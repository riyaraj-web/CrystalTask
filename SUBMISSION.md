# Crystal People (Lite) - Submission Document

## Project Overview

**Crystal People (Lite)** is an internal tool for monthly performance check-ins at Crystal Group. This prototype demonstrates AI-assisted performance reviews that improve manager feedback quality while keeping humans in control.

---

## 🔗 Links

### Hosted Application
**Live Demo**: [Will be added after Vercel deployment]

**Demo Credentials:**
- Manager: `neha` / `crystal`
- Employee: `aarav` / `crystal` (or any of the 20 employees)

### GitHub Repository
**Repository**: https://github.com/riyaraj-web/Crystal

---

## 🎯 Why This AI Design?

### The Problem
Managers write ~20 performance reviews per month. Under time pressure, feedback becomes:
- **Vague**: "Good work this month" (not actionable)
- **Inconsistent**: 3/5 scores with glowing comments (tone mismatch)
- **Biased**: Halo effect, recency bias, personality judgments instead of work behavior

Employees suffer because they need **specific, actionable feedback** to grow, but rarely get it at scale.

### The Solution
**AI improves human judgment instead of replacing it.** Three features address specific failure modes:

#### 1. Draft from My Notes
**Problem**: Rushed managers write vague feedback  
**Solution**: AI transforms rough notes + scores + history into structured feedback  
**Value**: Enforces structure (strength + improvement + next step), saves time, maintains fairness

**How it prevents hallucination:**
- System prompt explicitly forbids inventing facts
- Input includes all relevant context (scores, notes, 6-month history)
- Output is **always reviewed and edited** by manager before submission
- Never auto-submits

#### 2. Check for Fairness
**Problem**: Unconscious bias slips through (halo effect, vague language, tone mismatch)  
**Solution**: Pre-submission audit flags 6 common bias patterns  
**Value**: Catches problems before they reach employees

**Flags raised:**
1. Comment tone contradicts scores
2. Score with no supporting evidence
3. Vague phrases with no examples
4. Halo effect (all 3 scores identical)
5. 2+ point swing vs last month without explanation
6. Personality language instead of work behavior

**Output**: Green "looks consistent" OR amber panel with specific issues + suggestions  
**Never blocks submission** - manager decides

#### 3. Summarize My Progress (Coach)
**Problem**: Employees can't see patterns across multiple reviews  
**Solution**: AI analyzes trends and surfaces actionable insights  
**Value**: Helps employees understand their trajectory and get concrete next steps

**Output**: Summary (2-3 sentences), strengths, focus area, 2 next steps  
**Clearly labeled**: "Based on your manager's reviews. Their written feedback is the source of truth."

### Why This Works

1. **Grounded in Data**: Every AI call receives scores, notes, and history. No external context.
2. **Human in Control**: Draft → edit → submit. Check → review issues → decide. Coach → read with manager's words as truth.
3. **Transparent**: `ai_assisted` flag tracks usage for future analysis.
4. **Failure-safe**: AI errors show inline, never block saving reviews.
5. **Temperature 0.4**: Low enough for consistency, high enough for natural language.

---

## 🚀 What Would I Improve With More Time?

### High Priority (1-2 weeks)

**1. Real Authentication & Security**
- Replace hardcoded users with Supabase Auth
- RLS policies scoped to `auth.uid()`
- Rate limiting on `/api/ai` (20 calls/hour per user)
- Input validation and sanitization
- API key rotation policy

**2. Manager Features**
- **Team heatmap**: Visual grid of 20 employees × 12 months with color-coded scores
- **"Who is slipping" alert**: Flag 2+ months of declining scores automatically
- **Cross-manager calibration**: Compare score distributions to catch leniency/strictness bias

**3. AI Improvements**
- **Streaming responses**: Better UX for draft/coach on slow connections
- **Evals for fairness checker**: Labelled dataset of 100 good/bad reviews, measure precision/recall
- **Multi-turn coach**: Employee asks follow-up questions about their progress

### Medium Priority (2-4 weeks)

**4. Employee Features**
- **Goal setting**: Employees write monthly goals, manager references in review
- **Peer feedback**: Optional input from 2-3 teammates (manager sees summary)
- **Export as PDF**: Download review history for annual performance discussions

**5. Analytics Dashboard**
- Manager: average time per review, AI usage rate, edit rate after draft
- Employee: engagement (view rate, coach usage)
- Company: score trends, distribution analysis

**6. Production Infrastructure**
- Unit tests (Jest) for all components
- Integration tests (Playwright) for Supabase queries
- E2E tests for critical paths (login, submit, view)
- CI/CD with GitHub Actions
- Error tracking (Sentry)
- Performance monitoring

### Low Priority (Nice to Have)

**7. Advanced AI**
- Fine-tune model on company-specific examples (if >1000 historical reviews)
- Sentiment analysis to detect emotional language in comments
- Suggest calibration: "Your teamwork scores are 0.5 points higher than team average"

**8. Collaboration**
- Comments/replies on reviews (async discussion between manager and employee)
- Review templates for common roles
- Bulk import from existing HR systems

**9. Mobile Experience**
- Native mobile app or PWA
- Push notifications for new reviews
- Offline support

---

## 📊 Technical Highlights

### Stack
- **Frontend**: React 18 + Vite (JavaScript, plain CSS)
- **Backend**: Vercel serverless function (`/api/ai`)
- **Database**: Supabase (Postgres with RLS)
- **AI**: Groq API (llama-3.3-70b-versatile, JSON mode, temp 0.4)
- **Deploy**: Vercel

### Design System
- **Theme**: Crystal/facets (faceted gem logo, diamond timeline markers)
- **Colors**: 9-color palette with dark mode support
- **Fonts**: Bricolage Grotesque (headings), Instrument Sans (body)
- **Accessibility**: Visible focus, aria labels, reduced-motion support
- **Responsive**: Works down to 380px

### Data Model
- Single `reviews` table with compound unique constraint `(employee_id, month)`
- Indexes on `(employee_id, month DESC)` and `(manager_id, month)`
- RLS enabled (open for prototype, would use auth.uid() in production)
- `ai_assisted` flag tracks AI usage

### Security Considerations
- Groq API key server-side only (never reaches browser)
- RLS enabled on database (prototype uses open policies + client-side enforcement)
- `.env` files in `.gitignore`
- Input validation on AI endpoint
- Error messages show real Supabase errors (prototype only; production would mask)

---

## 🎓 Key Learnings

### AI Design Philosophy
The hardest part wasn't the AI integration—it was figuring out **where AI adds value vs where it creates risk**. Early prototypes had AI generating entire reviews automatically, but that:
1. Removed manager accountability
2. Created hallucination risk
3. Lost the manager's authentic voice

Switching to "AI improves judgment, doesn't replace it" led to the draft/check/coach model where humans stay in control.

### Hallucination Prevention
Three strategies that worked:
1. **Explicit grounding**: System prompts that forbid inventing facts
2. **Rich context**: Send scores, notes, history with every request
3. **Human review**: Never auto-submit; manager always edits

The `ai_assisted` flag lets us track which reviews used AI for future quality analysis.

### UX for AI Features
Users needed to understand:
- What the AI did (transparent system prompts in docs)
- When to use it (clear button labels: "Draft from my notes" not "Generate")
- How to verify output (hints: "Edit it so it sounds like you before saving")

The fairness checker's "issues + suggestions" format worked better than a simple pass/fail.

---

## 📝 Project Statistics

- **Files Created**: 19
- **Lines of Code**: ~3,900
- **Components**: 8 React components
- **AI Modes**: 3 (draft, check, coach)
- **Demo Users**: 21 (1 manager + 20 employees)
- **Build Time**: <6 seconds
- **Bundle Size**: 391 KB (gzipped: 111 KB)

---

## ✅ Acceptance Criteria Met

- ✅ `npm run build` passes with no errors
- ✅ Login as manager shows dashboard
- ✅ Submitting review writes to Supabase
- ✅ Updating same employee/month updates (no duplicates)
- ✅ Login as employee shows only own reviews
- ✅ All 3 AI buttons implemented with loading/error states
- ✅ Groq key server-side only (not in client bundle)
- ✅ No future months selectable
- ✅ Comment required before submission
- ✅ Scores always 1-5

---

## 🙏 Acknowledgments

Built as a hiring assignment prototype demonstrating:
- AI that improves human judgment instead of replacing it
- Production-ready architecture and documentation
- Accessible, responsive, distinctive design
- Security-conscious development practices

**Time Investment**: Requirements → Design → Implementation → Documentation  
**Focus**: Quality over features; working end-to-end system over breadth

---

## 📬 Contact

For questions about technical decisions, AI design philosophy, or implementation details, please refer to:
- `README.md` - Setup and usage guide
- `docs/TECHNICAL.md` - Full technical documentation with architecture, security analysis, and future improvements

---

*Built with React, Supabase, Groq AI, and careful attention to what managers and employees actually need.*
