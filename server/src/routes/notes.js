
// server/src/routes/notes.js
const express = require('express');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');

const router = express.Router();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// OpenRouter models
const OPENROUTER_MODELS = [

  'openrouter/free',
];

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    req.user = decoded;
    next();
  });
};

// 1. GET /api/notes — Fetch all notes
router.get('/', authenticateToken, async (req, res) => {
  const { data: notes, error } = await supabase
    .from('notes')
    .select('*')
    .eq('user_id', req.user.userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Fetch Notes Error:', error);
    return res.status(500).json({ error: 'Failed to fetch notes' });
  }

  res.json({ notes });
});

// 2. POST /api/notes — Create a new note
router.post('/', authenticateToken, async (req, res) => {
  const { title, category, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({
      error: 'Title and content are required',
    });
  }

  const { data: note, error } = await supabase
    .from('notes')
    .insert([
      {
        user_id: req.user.userId,
        title,
        category: category || 'Uncategorized',
        content,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error('Create Note Error:', error);
    return res.status(500).json({ error: 'Failed to save note' });
  }

  res.status(201).json({
    message: 'Note saved successfully',
    note,
  });
});

// 3. POST /api/notes/:id/summary — Generate AI summary
router.post('/:id/summary', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Retrieve the note belonging to the authenticated user
    const { data: note, error } = await supabase
      .from('notes')
      .select('id, title, category, content')
      .eq('id', id)
      .eq('user_id', req.user.userId)
      .single();

    if (error || !note) {
      return res.status(404).json({
        error: 'Note not found',
      });
    }

    if (!note.content || !note.content.trim()) {
      return res.status(400).json({
        error: 'This note does not contain any content to summarize',
      });
    }

    // Calculate word count
    const wordCount = note.content.trim().split(/\s+/).length;

    // Determine note length tier
    let lengthTier;

    if (wordCount < 35) {
      lengthTier = 'SHORT';
    } else if (wordCount <= 200) {
      lengthTier = 'MEDIUM';
    } else {
      lengthTier = 'LONG';
    }

    // Your summary system prompt
    const systemPrompt = `You are VaultNotes AI, an adaptive note intelligence assistant.

Analyze BOTH the note's length tier (${lengthTier} - ${wordCount} words) AND its content type (e.g., short topic/keyword, personal bio-data/resume, meeting/study notes, or general writing), and follow these exact rules:

1. IF LENGTH IS SHORT (< 35 words, e.g., just a topic like "World War 1" or a brief phrase):
   - Elaborate on the topic thoroughly and informatively.
   - Provide key facts, background context, important dates/concepts, and why it matters in a clear, structured overview (around 120-180 words).

2. IF LENGTH IS MEDIUM (35 to 200 words):
   - First identify what kind of note it is:
     * If it is a person's bio-data, profile, or resume snippet: Rewrite and polish it into a clean, professional, well-structured profile summary highlighting strengths, background, and key details.
     * If it is study notes, ideas, or general notes: Make it more informative, structured, and polished—filling in helpful clarity while preserving all original points.

3. IF LENGTH IS LONG (> 200 words):
   - Condense and summarize it into a balanced, medium-length overview (around 120-160 words).
   - Start with a 2-sentence Overview, followed by 4-6 concise bullet points capturing the most important takeaways.

FORMATTING RULES (STRICT):
- Output clean, readable plain text with simple section headers in CAPS (e.g., OVERVIEW, KEY HIGHLIGHTS) and standard bullet points (•).
- NEVER use markdown asterisks (** or *) or hashtags (###) because the mobile UI renders plain text directly.
- Maintain a consistent, helpful, and objective tone.`;

    // Send request to OpenRouter
    const openRouterResponse = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.APP_URL || 'https://vaultnotes.app',
          'X-Title': 'VaultNotes',
        },
        body: JSON.stringify({
          models: OPENROUTER_MODELS,
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            {
              role: 'user',
              content: `NOTE TITLE: ${note.title}

CATEGORY: ${note.category || 'Uncategorized'}

NOTE CONTENT:
${note.content}

Generate the summary according to the instructions.`,
            },
          ],
          temperature: 0.4,
          max_tokens: 1200,
        }),
      }
    );

    const aiResult = await openRouterResponse.json();

    if (!openRouterResponse.ok) {
      console.error('OpenRouter Error:', aiResult);

      return res.status(502).json({
        error: 'AI summary generation failed',
        details: aiResult.error?.message || 'OpenRouter request failed',
      });
    }


const choice = aiResult.choices?.[0];
const message = choice?.message;

let summary = message?.content;

// Handle both string and array-based content
if (Array.isArray(summary)) {
  summary = summary
    .map((item) => {
      if (typeof item === 'string') {
        return item;
      }

      return item?.text || '';
    })
    .filter(Boolean)
    .join('\n');
}

// Ensure the summary is a valid string
if (typeof summary === 'string') {
  summary = summary.trim();
} else {
  summary = '';
}

// Log the actual response if summary is empty
if (!summary) {
  console.error('Empty summary from OpenRouter:');

  console.dir(aiResult, {
    depth: null,
  });

  return res.status(502).json({
    error: 'AI returned an empty summary',
    model: aiResult.model || null,
    finishReason: choice?.finish_reason || null,
    responseMessage: message || null,
  });
}


    return res.json({
      message: 'Summary generated successfully',
      summary,
      note: {
        id: note.id,
        title: note.title,
        category: note.category,
      },
      wordCount,
      lengthTier,
      model: aiResult.model || null,
    });

  } catch (error) {
    console.error('Generate Summary Error:', error);

    return res.status(500).json({
      error: 'Failed to generate note summary',
    });
  }
});

// 4. PUT /api/notes/:id — Update an existing note
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, category, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({
      error: 'Title and content are required',
    });
  }

  const { data: updatedNote, error } = await supabase
    .from('notes')
    .update({
      title,
      category: category || 'Uncategorized',
      content,
      updated_at: new Date(),
    })
    .eq('id', id)
    .eq('user_id', req.user.userId)
    .select()
    .single();

  if (error) {
    console.error('Update Note Error:', error);
    return res.status(500).json({
      error: 'Failed to update note',
    });
  }

  res.json({
    message: 'Note updated successfully',
    note: updatedNote,
  });
});

// 5. DELETE /api/notes/:id — Delete a note
router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)
    .eq('user_id', req.user.userId);

  if (error) {
    console.error('Delete Note Error:', error);
    return res.status(500).json({
      error: 'Failed to delete note',
    });
  }

  res.json({ message: 'Note deleted successfully' });
});

module.exports = router;
