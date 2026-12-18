# AI Design Note

## Why This AI?

Managers write ~20 rushed reviews per month. The result: vague feedback ("good work"), inconsistent tone (3/5 scores with glowing comments), and unconscious bias (halo effect, personality judgments).

**AI solves this by improving manager judgment, not replacing it.**

### Three Features, Three Failure Modes

**1. Draft from My Notes**  
Transforms rough notes into structured, fair feedback (strength + improvement + next step).  
Manager edits before submitting. Never auto-submits.  
**Value**: Saves time while enforcing structure and consistency.

**2. Check for Fairness**  
Pre-submission audit flags 6 bias patterns: tone mismatch, vague language, halo effect, unexplained score swings, personality language, missing evidence.  
Shows specific issues + suggestions. Never blocks submission.  
**Value**: Catches unconscious bias before it reaches employees.

**3. Summarize My Progress (Coach)**  
Analyzes employee's review trends, surfaces patterns and next steps.  
Clearly labeled as derived from manager's words.  
**Value**: Helps employees see trajectory and get actionable guidance.

### Hallucination Prevention

1. **Explicit grounding**: System prompts forbid inventing facts
2. **Rich context**: Every AI call gets scores, notes, and 6-month history
3. **Human review**: Draft → manager edits → submit. Check → manager decides → submit.
4. **Transparent**: `ai_assisted` flag tracks usage for future quality analysis
5. **Failure-safe**: AI errors never block saving reviews

### Human Stays in Control

- AI drafts suggestions, manager reviews and edits
- AI flags issues, manager decides whether to fix
- AI analyzes trends, employee interprets with manager's words as truth

**Result**: Better feedback at scale without replacing human judgment or inventing facts.

---

## What I'd Improve With More Time

### High Priority (1-2 weeks)

**Security & Auth**:
- Real auth with Supabase Auth (replace hardcoded users)
- RLS policies scoped to `auth.uid()`
- Rate limiting on `/api/ai`
- Input validation and sanitization

**Manager Features**:
- Team heatmap (20 employees × 12 months visual grid)
- "Who is slipping" alert (auto-flag declining scores)
- Cross-manager calibration (detect leniency/strictness bias)

**AI Improvements**:
- Streaming responses for better UX
- Evals for fairness checker (labelled dataset, measure precision/recall)
- Multi-turn coach (employee asks follow-up questions)

### Medium Priority (2-4 weeks)

**Employee Features**:
- Goal setting (employees write goals, manager references in review)
- Peer feedback (optional input from teammates)
- Export as PDF

**Analytics**:
- Manager: time per review, AI usage rate, edit rate after draft
- Employee: engagement (view rate, coach usage)
- Company: score trends, distribution analysis

**Testing**:
- Unit tests (Jest), integration tests (Playwright), E2E tests
- CI/CD with GitHub Actions
- Error tracking (Sentry)

### Low Priority (Nice to Have)

- Fine-tune model on company-specific examples (if >1000 historical reviews)
- Sentiment analysis to detect emotional language
- Mobile app/PWA with offline support
- Review templates for common roles
- Bulk import from existing HR systems

---

## Key Insight

The hardest part wasn't integrating AI—it was figuring out **where AI adds value vs where it creates risk**.

Early prototypes had AI generating entire reviews automatically. But that:
1. Removed manager accountability
2. Created hallucination risk
3. Lost the manager's authentic voice

Switching to "AI improves judgment, doesn't replace it" led to the draft/check/coach model where:
- Managers save time but stay accountable
- AI catches bias but managers decide
- Employees get insights but managers own the relationship

**This is AI that makes humans better, not AI that replaces them.**

---

*Total development time: Requirements → Design → Implementation → Documentation*  
*Focus: Quality over features; working end-to-end system; production-ready architecture*
