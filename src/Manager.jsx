import { useState, useEffect } from 'react';
import { supabase } from './supabase.js';
import { callAI } from './ai.js';
import { EMPLOYEES, getEmployeeName } from './users.js';
import { ScoreInput, ScoreChip, formatMonth, formatDate, calculateAverage, getCurrentMonth, getMonthOptions } from './ui.jsx';

function Manager({ manager }) {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [selectedEmployee, setSelectedEmployee] = useState(EMPLOYEES[0]);
  const [reviews, setReviews] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form state
  const [outputQuality, setOutputQuality] = useState(3);
  const [attendance, setAttendance] = useState(3);
  const [teamwork, setTeamwork] = useState(3);
  const [comment, setComment] = useState('');
  const [aiAssisted, setAiAssisted] = useState(false);
  
  // AI state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [draftHint, setDraftHint] = useState('');
  const [fairnessResult, setFairnessResult] = useState(null);
  
  // History for selected employee
  const [employeeHistory, setEmployeeHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Load reviews for selected month
  useEffect(() => {
    loadReviews();
  }, [selectedMonth]);

  // Load history and current review when employee changes
  useEffect(() => {
    loadEmployeeHistory();
    loadCurrentReview();
  }, [selectedEmployee, selectedMonth]);

  async function loadReviews() {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('employee_id')
        .eq('manager_id', manager.id)
        .eq('month', selectedMonth);

      if (error) throw error;

      const reviewMap = {};
      data.forEach(r => {
        reviewMap[r.employee_id] = true;
      });
      setReviews(reviewMap);
    } catch (err) {
      console.error('Error loading reviews:', err);
    }
  }

  async function loadEmployeeHistory() {
    setHistoryLoading(true);
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('employee_id', selectedEmployee.id)
        .order('month', { ascending: false })
        .limit(8);

      if (error) throw error;
      setEmployeeHistory(data || []);
    } catch (err) {
      console.error('Error loading history:', err);
      setEmployeeHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }

  async function loadCurrentReview() {
    setLoading(true);
    setError('');
    setDraftHint('');
    setFairnessResult(null);
    
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('employee_id', selectedEmployee.id)
        .eq('month', selectedMonth)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setOutputQuality(data.output_quality);
        setAttendance(data.attendance);
        setTeamwork(data.teamwork);
        setComment(data.comment);
        setAiAssisted(data.ai_assisted);
      } else {
        setOutputQuality(3);
        setAttendance(3);
        setTeamwork(3);
        setComment('');
        setAiAssisted(false);
      }
    } catch (err) {
      setError(`Failed to load review: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    
    if (!comment.trim()) {
      setError('Comment is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error } = await supabase
        .from('reviews')
        .upsert({
          employee_id: selectedEmployee.id,
          manager_id: manager.id,
          month: selectedMonth,
          output_quality: outputQuality,
          attendance: attendance,
          teamwork: teamwork,
          comment: comment.trim(),
          ai_assisted: aiAssisted
        }, {
          onConflict: 'employee_id,month'
        });

      if (error) throw error;

      await loadReviews();
      await loadEmployeeHistory();
      setDraftHint('');
      setFairnessResult(null);
    } catch (err) {
      setError(`Failed to save review: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleDraft() {
    setAiLoading(true);
    setAiError('');
    setDraftHint('');

    try {
      const last6 = employeeHistory.filter(r => r.month !== selectedMonth).slice(0, 6);
      
      const result = await callAI('draft', {
        employeeName: selectedEmployee.name,
        month: selectedMonth,
        scores: { outputQuality, attendance, teamwork },
        notes: comment,
        history: last6
      });

      setComment(result.comment);
      setAiAssisted(true);
      setDraftHint('Draft added. Edit it so it sounds like you before saving.');
    } catch (err) {
      setAiError(`Draft failed: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  }

  async function handleCheck() {
    if (!comment.trim()) return;

    setAiLoading(true);
    setAiError('');
    setFairnessResult(null);

    try {
      const result = await callAI('check', {
        scores: { outputQuality, attendance, teamwork },
        comment: comment,
        history: employeeHistory.filter(r => r.month !== selectedMonth).slice(0, 6)
      });

      setFairnessResult(result);
    } catch (err) {
      setAiError(`Check failed: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  }

  const reviewedCount = Object.keys(reviews).length;
  const isExisting = reviews[selectedEmployee.id];

  return (
    <div className="manager-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Team reviews</h2>
          <select 
            className="month-picker" 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {getMonthOptions().map(month => (
              <option key={month} value={month}>{formatMonth(month)}</option>
            ))}
          </select>
          <div className="review-counter">
            {reviewedCount}/20 reviewed
          </div>
        </div>

        <div className="employee-list">
          {EMPLOYEES.map(emp => (
            <div
              key={emp.id}
              className={`employee-item ${selectedEmployee.id === emp.id ? 'active' : ''}`}
              onClick={() => setSelectedEmployee(emp)}
            >
              <div className={`review-dot ${reviews[emp.id] ? 'reviewed' : ''}`}></div>
              <span>{emp.name}</span>
            </div>
          ))}
        </div>
      </aside>

      <main className="main-panel">
        {loading && <div className="loading-state">Loading...</div>}
        
        {!loading && (
          <form className="review-form" onSubmit={handleSubmit}>
            <h1>{selectedEmployee.name}</h1>
            <p style={{ color: 'var(--muted)', marginBottom: 'var(--space-xl)' }}>
              {formatMonth(selectedMonth)}
            </p>

            <div className="form-section">
              <h3 className="section-title">Performance scores</h3>
              <div className="score-input-group">
                <ScoreInput
                  name="output-quality"
                  label="Output quality"
                  value={outputQuality}
                  onChange={setOutputQuality}
                />
                <ScoreInput
                  name="attendance"
                  label="Attendance"
                  value={attendance}
                  onChange={setAttendance}
                />
                <ScoreInput
                  name="teamwork"
                  label="Teamwork"
                  value={teamwork}
                  onChange={setTeamwork}
                />
              </div>
            </div>

            <div className="form-section">
              <h3 className="section-title">Your feedback</h3>
              <textarea
                className="form-textarea"
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setDraftHint('');
                }}
                placeholder="Write your feedback for this employee..."
              />

              <div className="ai-tools">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDraft}
                  disabled={aiLoading}
                >
                  {aiLoading ? 'Drafting...' : 'Draft from my notes'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCheck}
                  disabled={aiLoading || !comment.trim()}
                >
                  {aiLoading ? 'Checking...' : 'Check for fairness'}
                </button>
              </div>

              {draftHint && <div className="ai-hint">{draftHint}</div>}
              {aiError && <div className="form-error">{aiError}</div>}
            </div>

            {fairnessResult && (
              <div className={`fairness-check ${fairnessResult.verdict}`}>
                <div className="fairness-verdict">
                  {fairnessResult.verdict === 'ok' ? '✓ Looks consistent. Nothing to flag.' : '⚠ Worth a second look before you submit'}
                </div>
                {fairnessResult.issues && fairnessResult.issues.length > 0 && (
                  <div className="fairness-issues">
                    {fairnessResult.issues.map((issue, i) => (
                      <div key={i} className="fairness-issue">
                        <div className="issue-title">{issue.title}</div>
                        <div className="issue-detail">{issue.detail}</div>
                        <div className="issue-suggestion">Try: {issue.suggestion}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {error && <div className="form-error">{error}</div>}

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 'var(--space-lg)' }}>
              {isExisting ? 'Update review' : 'Submit review'}
            </button>

            <div className="previous-reviews">
              <h3>Previous reviews</h3>
              {historyLoading && <div className="loading-state">Loading history...</div>}
              
              {!historyLoading && employeeHistory.length === 0 && (
                <p style={{ color: 'var(--muted)', marginTop: 'var(--space-md)' }}>
                  No previous reviews. This sets the baseline.
                </p>
              )}

              {!historyLoading && employeeHistory.length > 0 && (
                <div className="review-history">
                  {employeeHistory.map(review => (
                    <div key={review.id} className="review-card">
                      <div className="review-meta">
                        <span className="review-month">{formatMonth(review.month)}</span>
                        <span className="review-date">{formatDate(review.created_at)}</span>
                      </div>
                      <div className="scores-row">
                        <ScoreChip label="Output" value={review.output_quality} />
                        <ScoreChip label="Attendance" value={review.attendance} />
                        <ScoreChip label="Teamwork" value={review.teamwork} />
                      </div>
                      <div className="review-comment">{review.comment}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default Manager;
