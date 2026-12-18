# Technical Documentation

## Stack

- **Frontend**: React 18 with Vite, JavaScript (no TypeScript), plain CSS (no UI libraries)
- **Database**: Supabase (Postgres) with Row Level Security
- **AI**: Groq API (llama-3.3-70b-versatile) via Vercel serverless function
- **Deploy**: Vercel (frontend + serverless functions)
- **Auth**: Hardcoded users with localStorage session (prototype only)

## Data Model

### `reviews` table

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| employee_id | text | Not null |
| manager_id | text | Not null |
| month | text | Not null, format `YYYY-MM` |
| output_quality | smallint | Not null, 1-5 |
| attendance | smallint | Not null, 1-5 |
| teamwork | smallint | Not null, 1-5 |
| comment | text | Not null, default empty string |
| ai_assisted | boolean | Not null, default false |
| created_at | timestamptz | Not null, default now() |

**Unique constraint**: `(employee_id, month)` — one review per employee per month

**Indexes**:
- `idx_reviews_employee_month` on `(employee_id, month DESC)` for employee dashboard
- `idx_reviews_manager_month` on `(manager_id, month)` for manager queries

**Row Level Security**: Enabled with open policies for prototype. Production would use:
```sql
-- Managers can see/edit their team's reviews
CREATE POLICY "Managers access own team" ON reviews
  FOR ALL
  USING (manager_id = auth.uid());

-- Employees can see only their own reviews
CREATE POLICY "Employees see own reviews" ON reviews
  FOR SELECT
  USING (employee_id = auth.uid());
```

## User Flow

### Manager Flow

1. Sign in as manager (username `neha`, password `crystal`)
2. Select month from picker (default: current month, max: current month, no future months)
3. Click employee from sidebar (shows reviewed/not-reviewed dots)
4. View or edit scores (1-5 segmented controls)
5. Write or edit comment
6. **Optional**: Click "Draft from my notes" to generate structured feedback
7. **Optional**: Click "Check for fairness" to audit before submission
8. Submit (upserts on `employee_id, month`)
9. Repeat for next employee

### Employee Flow

1. Sign in as employee (username = lowercase first name, password `crystal`)
2. View latest average score with sparkline
3. Scroll timeline of past reviews (newest first)
4. **Optional**: Click "Summarise my progress" for AI coaching
5. Read coach's summary, strengths, focus area, next steps

## AI Design

### Problem Statement

Managers write ~20 reviews per month. Under time pressure, feedback becomes:
- Vague ("Good work this month")
- Inconsistent (tone doesn't match scores)
- Biased (halo effect, recency bias, personality judgments)

This hurts employees who need specific, actionable feedback to grow.

### Solution Strategy

AI improves the quality of human judgment without replacing it. Three features:

#### 1. Draft from my notes

**What it does**: Transforms rough notes + scores + history into structured, fair feedback

**System prompt**:
- Help managers write fair, specific, kind feedback
- Ground every statement in scores, notes, or history
- NEVER invent incidents or facts
- Include one strength, one area to improve, one next step
- Mention change vs last month if history exists
- 3-5 sentences, second person, plain language

**Input**: employee name, month, three scores, manager's notes, last 6 reviews

**Output**: `{comment: string}`

**UI behavior**:
- Fills textarea
- Sets `ai_assisted = true`
- Shows hint: "Draft added. Edit it so it sounds like you before saving."
- Manager edits before submitting

**Hallucination prevention**:
- Explicit instruction to ground in provided data only
- Notes and history given as context
- Manager reviews and edits output
- Never auto-submits

#### 2. Check for fairness

**What it does**: Pre-submission audit for common bias patterns

**System prompt**: Flag only REAL problems, max 4:
1. Comment tone contradicts scores
2. A score with no supporting evidence in comment
3. Vague phrases with no example
4. Halo effect (all scores identical, no differentiation)
5. 2+ point swing vs last month without explanation
6. Language about personality instead of work

**Input**: scores, comment, last 6 reviews

**Output**: `{verdict: "ok"|"review", issues: [{title, detail, suggestion}]}`

**UI behavior**:
- Green panel: "Looks consistent. Nothing to flag."
- Amber panel: "Worth a second look before you submit" with issue list
- Each issue shows title, detail, "Try:" suggestion
- Never blocks submission

**Value**: Catches unconscious bias before it reaches employees

#### 3. Summarise my progress (coach)

**What it does**: Employee-facing career coach analyzing review trends

**System prompt**:
- Supportive career coach
- Use only data given
- Honest but encouraging

**Input**: employee name, up to 8 most recent reviews

**Output**: `{summary: string, strengths: [string], focus: string, next_steps: [string, string]}`

**UI behavior**:
- Card with summary, strengths, focus, next steps
- Note: "This summary is based on your manager's reviews. Their written feedback is the source of truth."

**Value**: Helps employees see patterns and get actionable next steps

### Hallucination Prevention

1. **Explicit grounding instructions** in every system prompt
2. **Structured JSON output** with constrained fields
3. **Human in the loop**: Draft and check never auto-submit; coach clearly labeled as derived
4. **ai_assisted flag** tracks which reviews used AI for future analysis
5. **Temperature 0.4**: Low enough for consistency, high enough for natural language

### Human Stays in Control

- AI drafts → manager edits → manager submits
- AI checks → manager reads issues → manager decides → manager submits
- AI coaches → employee reads → employee interprets with manager's words as source of truth
- **AI failure never blocks saving a review**: errors show inline, user continues

## Security

### Prototype Limitations

1. **No real authentication**: Hardcoded users, shared password, localStorage session
2. **Open RLS policies**: Any client with the anon key can read/write all reviews
3. **No rate limiting**: AI endpoint can be called repeatedly
4. **No input validation**: Basic checks only, no sanitization
5. **API key security**: Groq key is server-side only (correct), but no rotation policy

### Production Requirements

1. **Supabase Auth**: Email/password with magic links
2. **RLS policies scoped to auth.uid()**:
   ```sql
   -- Managers see only their team
   USING (manager_id = auth.uid())
   
   -- Employees see only own reviews
   USING (employee_id = auth.uid())
   ```
3. **Rate limiting**: Edge middleware on `/api/ai` (e.g., 20 requests/hour per user)
4. **Input sanitization**: Validate all user inputs, escape SQL, limit comment length
5. **API key rotation**: Groq key in Vercel secrets with rotation policy
6. **Audit log**: Track all review edits, AI calls, login attempts
7. **HTTPS only**: Enforce in production
8. **CSP headers**: Prevent XSS

## Architecture

### Request Flow: Manager Submits Review

```
Manager → App.jsx → Manager.jsx → handleSubmit()
  ↓
supabase.from('reviews').upsert({...})
  ↓
Supabase validates & writes
  ↓
loadReviews() refreshes sidebar dots
  ↓
loadEmployeeHistory() refreshes history panel
```

### Request Flow: AI Draft

```
Manager → "Draft from my notes" button → handleDraft()
  ↓
callAI('draft', {employeeName, month, scores, notes, history})
  ↓
fetch('/api/ai', {mode: 'draft', payload: {...}})
  ↓
api/ai.js → handleDraft()
  ↓
callGroq(systemPrompt, userPrompt)
  ↓
Groq API (llama-3.3-70b-versatile, JSON mode, temp 0.4)
  ↓
JSON.parse(response.content)
  ↓
Return {comment: string} → Manager.jsx
  ↓
setComment(result.comment)
  ↓
Show hint: "Draft added. Edit it..."
```

### Request Flow: Employee Views Reviews

```
Employee → App.jsx → Employee.jsx → useEffect()
  ↓
supabase.from('reviews')
  .select('*')
  .eq('employee_id', employee.id)
  .order('month', {ascending: false})
  ↓
setReviews(data)
  ↓
Render timeline with sparkline
```

## Why This AI, and What Next

### The Problem

Managers' failure mode under time pressure:
- Rushed, vague feedback ("Good job")
- Inconsistent (3/5 scores with glowing comment)
- Biased (halo effect, recency, personality judgments)

Employees suffer: they need specific, actionable feedback to grow, but rarely get it at scale.

### Why This Solution

AI improves judgment instead of replacing it:
- **Draft**: Saves time while enforcing structure (strength + improvement + next step)
- **Check**: Catches unconscious bias before it reaches employees
- **Coach**: Surfaces patterns employees might miss

Manager stays in control: AI never auto-submits. Output is always reviewed.

### Improvements With More Time

**Auth & Security**:
- Real auth with Supabase Auth
- RLS policies scoped to auth.uid()
- Rate limiting on /api/ai
- Input validation and sanitization

**Manager Features**:
- Team heatmap: visual grid of all 20 employees across 12 months
- "Who is slipping" alert: flag 2+ months of declining scores
- Cross-manager calibration: compare score distributions to catch leniency/strictness bias

**AI Improvements**:
- Streaming responses for draft/coach (better UX on slow connections)
- Evals for fairness checker: labelled dataset of good/bad reviews, measure precision/recall
- Fine-tuned model on company-specific feedback examples (if >1000 historical reviews)
- Multi-turn coach: employee asks follow-up questions

**Employee Features**:
- Goal setting: employee writes monthly goals, manager references in review
- Peer feedback: collect input from 2-3 teammates (optional)
- Export reviews as PDF for performance discussions

**Analytics**:
- Manager dashboard: average time per review, AI usage rate, edit rate after draft
- Employee engagement: how many view their reviews, use the coach
- Score trends: company-wide averages over time

**Testing**:
- Unit tests for all components
- Integration tests for Supabase queries
- E2E tests for critical paths (login, submit review, view timeline)
- AI output tests: golden set of inputs with expected patterns
