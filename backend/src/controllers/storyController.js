import { supabase, supabaseAdmin } from '../config/supabase.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../../uploads');

// Helper: wait
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function ensureFileExistsWithRetry(filePath, attempts = 5, delayMs = 200) {
  for (let i = 0; i < attempts; i++) {
    try {
      if (fs.existsSync(filePath)) return true;
    } catch {
      // ignore and retry
    }
    await wait(delayMs);
  }
  return false;
}

// ✅ Helper to extract Supabase user from token
async function getSupabaseUser(req) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return null;
    const { data, error } = await supabase.auth.getUser(token);
    if (error) {
      console.error('Error verifying Supabase token:', error.message);
      return null;
    }
    return data.user;
  } catch (err) {
    console.error('Error extracting user from token:', err);
    return null;
  }
}

// ✅ Create a new travel story
export const createStory = async (req, res) => {
  try {
    // Determine user id: prefer JWT-decoded user on req (set by tryAuthenticate/authenticate),
    // fall back to Supabase token if present. If neither available, allow anonymous submission.
    let user = null;
    if (req.user && req.user.userId) {
      user = { id: req.user.userId };
    } else {
      const supUser = await getSupabaseUser(req);
      if (supUser) user = { id: supUser.id };
    }

    const { title, content, location } = req.body;
    console.log('createStory request by:', user ? user.id : 'anonymous', { title, content, location });

    // --- Handle optional uploaded image ---
    let image_url = null;
    if (req.file) {
      const filePath = path.join(uploadsDir, req.file.filename);
      const exists = await ensureFileExistsWithRetry(filePath, 6, 200);
      if (exists) {
        try {
          const fd = await fs.promises.open(filePath, 'r');
          const { buffer } = await fd.read(Buffer.alloc(64), 0, 64, 0);
          await fd.close();

          const header = buffer.slice(0, 12);
          const isJpeg = header[0] === 0xff && header[1] === 0xd8;
          const isPng = header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
          const isGif = header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46;
          const isWebp = header.slice(0,4).toString() === 'RIFF' && buffer.slice(8,12).toString() === 'WEBP';
          const isSvg = buffer.slice(0,4).toString().trim().startsWith('<');
          const isHeic = buffer.slice(4,8).toString() === 'ftyp' && /heic|heix|mif1|msf1/.test(buffer.slice(8,12).toString());

          if (isJpeg || isPng || isGif || isWebp || isSvg || isHeic) {
            image_url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
          } else {
            console.warn('Uploaded file failed signature check, deleting:', filePath);
            await fs.promises.unlink(filePath);
          }
        } catch (err) {
          console.error('Error validating image file:', err);
          try { await fs.promises.unlink(filePath); } catch {}
        }
      }
    }

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    // ✅ Insert story into Supabase using admin client so backend controls permissions
    const { data, error } = await supabaseAdmin
      .from('travel_stories')
      .insert([
        {
          user_id: req.user && req.user.userId ? req.user.userId : null,
          title,
          content,
          location,
          image_url,
        },
      ])
      .select(`*, user:user_id (id, name)`)
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Story created successfully',
      story: data,
    });
  } catch (error) {
    console.error('Create story error:', error);
    res.status(500).json({ error: 'Failed to create story' });
  }
};

// ✅ List uploaded files
export const listUploads = async (req, res) => {
  try {
    if (!fs.existsSync(uploadsDir)) return res.json({ files: [] });
    const files = await fs.promises.readdir(uploadsDir);
    res.json({ files });
  } catch (error) {
    console.error('Error listing uploads:', error);
    res.status(500).json({ error: 'Failed to list uploads' });
  }
};

// ✅ Get all stories (for admin or feed)
export const getAllStories = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('travel_stories')
      .select(`*, user:user_id (id, name)`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ stories: data });
  } catch (error) {
    console.error('Get stories error:', error);
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
};

// ✅ Get stories by logged-in user
export const getUserStories = async (req, res) => {
  try {
    const user = await getSupabaseUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { data, error } = await supabaseAdmin
      .from('travel_stories')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ stories: data });
  } catch (error) {
    console.error('Get user stories error:', error);
    res.status(500).json({ error: 'Failed to fetch user stories' });
  }
};

// ✅ Delete a story
export const deleteStory = async (req, res) => {
  try {
    const user = await getSupabaseUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { storyId } = req.params;
    const { error } = await supabaseAdmin
      .from('travel_stories')
      .delete()
      .eq('id', storyId)
      .eq('user_id', user.id);

    if (error) throw error;
    res.json({ message: 'Story deleted successfully' });
  } catch (error) {
    console.error('Delete story error:', error);
    res.status(500).json({ error: 'Failed to delete story' });
  }
};
