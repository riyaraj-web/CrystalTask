import { useState, useEffect } from 'react';
import { supabase } from './supabase.js';
import { callAI } from './ai.js';
import { getFirstName } from './users.js';
import { ScoreChip, Sparkline, formatMonth, formatDate, calculateAverage } from './ui.jsx';

function Employee({ employee }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [coachResult, setCoachResult] = useState(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState('');

  useEffect(() => {
    loadReviews();
  }, [employee]);

  async function loadReviews() {
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('employee_id', employee.id)
        .order('month', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      setError(`Failed to load reviews: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleCoach() {
    if (reviews.length === 0) return;

    setCoachLoading(true);
    setCoachError('');

    try {
      const recent = reviews.slice(0, 8);
      const result = await callAI('coach', {
        employeeName: employee.name,
        reviews: recent
      });

      setCoachResult(result);
    } catch (err) {
      setCoachError(`Coach failed: ${err.message}`);
    } finally {
      setCoachLoading(false);
    }
  }

  const latestReview = reviews[0];
  const sparklineData = reviews.slice(0, 6).reverse().map(r => 
    parseFloat(calculateAverage(r.output_quality, r.attendance, r.teamwork))
  );

  return (
    <div className="employee-dashboard">
      {loading && <div className="loading-state">Loading your reviews...</div>}
      {error && <div className="error-state">{error}</div>}

      {!loading && reviews.length === 0 && (
        <div className="empty-state">
          No reviews yet. Your first monthly check-in will show up here once your manager submits it.
        </div>
      )}

      {!loading && reviews.length > 0 && (
        <>
          <div className="employee-header">
            <h1 className="employee-greeting">
              Hello, {getFirstName(employee.name)}
            </h1>

            {latestReview && (
              <>
                <div className="current-score">
                  <span className="score-big">
                    {calculateAverage(latestReview.output_quality, latestReview.attendance, latestReview.teamwork)}
                  </span>
                  <span className="score-context">/ 5 in {formatMonth(latestReview.month)}</span>
                </div>

                {sparklineData.length > 1 && (
                  <Sparkline data={sparklineData} />
                )}
              </>
            )}

            {reviews.length > 0 && (
              <div style={{ marginTop: 'var(--space-lg)' }}>
                <button
                  onClick={handleCoach}
                  className="btn btn-secondary"
                  disabled={coachLoading}
                >
                  {coachLoading ? 'Analyzing...' : 'Summarise my progress'}
                </button>
              </div>
            )}

            {coachError && <div className="form-error" style={{ marginTop: 'var(--space-md)' }}>{coachError}</div>}
          </div>

          {coachResult && (
            <div className="coach-card">
              <p className="coach-summary">{coachResult.summary}</p>

              {coachResult.strengths && coachResult.strengths.length > 0 && (
                <div className="coach-section">
                  <h3>Your strengths</h3>
                  <ul className="coach-list">
                    {coachResult.strengths.map((strength, i) => (
                      <li key={i}>{strength}</li>
                    ))}
                  </ul>
                </div>
              )}

              {coachResult.focus && (
                <div className="coach-section">
                  <h3>Area to focus on</h3>
                  <p>{coachResult.focus}</p>
                </div>
              )}

              {coachResult.next_steps && coachResult.next_steps.length > 0 && (
                <div className="coach-section">
                  <h3>Next steps</h3>
                  <ul className="coach-list">
                    {coachResult.next_steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="coach-note">
                This summary is based on your manager's reviews. Their written feedback is the source of truth.
              </div>
            </div>
          )}

          <div className="timeline">
            {reviews.map(review => {
              const avg = calculateAverage(review.output_quality, review.attendance, review.teamwork);
              return (
                <div key={review.id} className="timeline-item">
                  <div className="timeline-marker"></div>
                  <div className="review-card">
                    <div className="review-meta">
                      <span className="review-month">{formatMonth(review.month)}</span>
                      <span className="review-date">{formatDate(review.created_at)}</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--facet-teal)', marginBottom: 'var(--space-sm)' }}>
                      {avg} / 5
                    </div>
                    <div className="scores-row">
                      <ScoreChip label="Output quality" value={review.output_quality} />
                      <ScoreChip label="Attendance" value={review.attendance} />
                      <ScoreChip label="Teamwork" value={review.teamwork} />
                    </div>
                    <blockquote className="review-comment" style={{ 
                      borderLeft: '3px solid var(--facet-teal)', 
                      paddingLeft: 'var(--space-md)',
                      margin: '0'
                    }}>
                      {review.comment}
                    </blockquote>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default Employee;
