import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  User,
  MapPin,
  Calendar,
  Layers,
  Heart,
  FileSpreadsheet,
  AlertOctagon,
  Sparkles,
  Send,
  Trash2,
  Database,
  PlusCircle,
  FileText,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Info,
  Clock,
  ArrowRight,
  ClipboardList
} from 'lucide-react';
import {
  sendChatMessage,
  fetchInteractions,
  saveCurrentInteraction,
  deleteInteraction,
  clearForm,
  setActiveTab,
  resetChat,
  setFormFields
} from './store/interactionSlice';
import './App.css';

export default function App() {
  const dispatch = useDispatch();
  const {
    currentForm,
    chatHistory,
    savedInteractions,
    loading,
    saving,
    error,
    activeTab
  } = useSelector((state) => state.interaction);

  const [promptText, setPromptText] = useState('');
  const [selectedSavedInteraction, setSelectedSavedInteraction] = useState(null);
  const messagesEndRef = useRef(null);


  // Fetch interactions on mount
  useEffect(() => {
    dispatch(fetchInteractions());
  }, [dispatch]);

  // Scroll to bottom of chat when history changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (!promptText.trim()) return;

    dispatch(
      sendChatMessage({
        prompt: promptText,
        current_form: currentForm,
        history: chatHistory
      })
    );
    setPromptText('');
  };


  const handleSaveToCRM = () => {
    // Validate that we have at least hcp name to save
    if (!currentForm.hcp_name) {
      alert('Please use the AI Assistant to log details before saving (HCP Name is required).');
      return;
    }
    dispatch(saveCurrentInteraction(currentForm));
  };

  const handleDeleteLog = (id, e) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this interaction log?')) {
      dispatch(deleteInteraction(id));
      if (selectedSavedInteraction?.id === id) {
        setSelectedSavedInteraction(null);
      }
    }
  };

  const loadSavedToDraft = (log) => {
    // Load saved details back into active draft state
    dispatch(setFormFields(log));
    dispatch(setActiveTab('log'));
  };

  const handleClearDraft = () => {
    if (confirm('Clear the current form draft?')) {
      dispatch(clearForm());
    }
  };

  const handleResetChatHistory = () => {
    if (confirm('Reset chat history?')) {
      dispatch(resetChat());
    }
  };

  return (
    <div className="app-container">
      {/* Top Application Bar */}
      <header className="app-header glass-panel" style={{ padding: '1rem 1.5rem', borderRadius: 'var(--radius-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: 'var(--primary)', color: 'white', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
            <Database size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Aura CRM <span className="badge badge-blue">HCP Module</span>
            </h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI-First Interaction Logging Engine</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => dispatch(setActiveTab('log'))}
            className={`btn ${activeTab === 'log' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem' }}
          >
            <PlusCircle size={16} />
            Active Workspace
          </button>
          <button
            onClick={() => dispatch(setActiveTab('list'))}
            className={`btn ${activeTab === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem' }}
          >
            <ClipboardList size={16} />
            Logged Interactions ({savedInteractions.length})
          </button>
        </div>
      </header>

      {/* Main Workspace Area */}
      {activeTab === 'log' ? (
        <div className="app-body">
          {/* LEFT SIDE: STRUCTURED CRM FORM */}
          <div className="dashboard-panel glass-panel">
            <div className="dashboard-header">
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)' }}>HCP CRM Interaction Record</h2>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Auto-populated through Conversational AI actions</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="pulse-active" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)', display: 'inline-block' }}></span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)' }}>AI-Sync Active</span>
              </div>
            </div>

            <div className="dashboard-content">
              {/* Note banner explaining read-only state */}
              <div style={{
                background: 'var(--primary-light)',
                border: '1px solid rgba(2, 132, 199, 0.2)',
                borderRadius: 'var(--radius-md)',
                padding: '0.75rem 1rem',
                marginBottom: '1.25rem',
                fontSize: '0.8rem',
                color: 'var(--primary-hover)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.5rem'
              }}>
                <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  <strong>AI-First Control:</strong> This form is read-only. Fill out and edit details dynamically by talking to the Copilot on the right side.
                </span>
              </div>

              {/* CARD 1: HCP & CLINIC DETAILS */}
              <div className="card-section">
                <h3 className="card-title">
                  <User size={16} color="var(--primary)" />
                  HCP & Location Details
                </h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Healthcare Professional (HCP) Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Waiting for AI extraction..."
                      value={currentForm.hcp_name || ''}
                      readOnly
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Hospital / Clinic / Location</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Waiting for AI extraction..."
                      value={currentForm.hospital_clinic || ''}
                      readOnly
                    />
                  </div>
                  <div className="form-group form-group-full">
                    <label className="form-label">Interaction Date</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Waiting for AI extraction..."
                        value={currentForm.interaction_date || ''}
                        readOnly
                        style={{ paddingLeft: '2.5rem' }}
                      />
                      <Calendar size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 2: DISCUSSION DETAILS */}
              <div className="card-section">
                <h3 className="card-title">
                  <Layers size={16} color="var(--primary)" />
                  Discussion Dynamics
                </h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Products Discussed</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Waiting for AI extraction..."
                      value={currentForm.products_discussed || ''}
                      readOnly
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sentiment</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Waiting for AI extraction..."
                        value={currentForm.sentiment || ''}
                        readOnly
                        style={{
                          color: currentForm.sentiment?.toLowerCase() === 'positive' ? 'var(--color-compliant)' :
                                 currentForm.sentiment?.toLowerCase() === 'negative' ? 'var(--color-danger)' : 'inherit',
                          fontWeight: currentForm.sentiment ? '600' : 'normal'
                        }}
                      />
                      <Heart size={16} color="var(--text-muted)" style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                  </div>
                  <div className="form-group form-group-full">
                    <label className="form-label">Brochures / Materials Shared</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Waiting for AI extraction..."
                      value={currentForm.brochures_shared || ''}
                      readOnly
                    />
                  </div>
                </div>
              </div>

              {/* CARD 3: NOTES & SUMMARIES */}
              <div className="card-section">
                <h3 className="card-title">
                  <FileText size={16} color="var(--primary)" />
                  Narrative & AI Intelligence
                </h3>
                <div className="form-grid">
                  <div className="form-group form-group-full">
                    <label className="form-label">Discussion Notes</label>
                    <textarea
                      className="form-input form-textarea"
                      placeholder="Draft notes will appear here..."
                      value={currentForm.notes || ''}
                      readOnly
                    />
                  </div>
                  <div className="form-group form-group-full">
                    <label className="form-label" style={{ color: 'var(--primary)', fontWeight: '700' }}>
                      <Sparkles size={14} />
                      AI Generated Summary
                    </label>
                    <textarea
                      className="form-input form-textarea"
                      placeholder="Ask the AI 'Summarize this interaction' to populate..."
                      value={currentForm.ai_summary || ''}
                      readOnly
                      style={{
                        backgroundColor: currentForm.ai_summary ? 'var(--primary-light)' : '#f8fafc',
                        border: currentForm.ai_summary ? '1px dashed var(--primary)' : '1px solid var(--border-color)'
                      }}
                    />
                  </div>
                  <div className="form-group form-group-full">
                    <label className="form-label">Follow-Up Action Plan</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ask 'What follow-up action do you recommend?' to populate..."
                      value={currentForm.follow_up_needed || ''}
                      readOnly
                    />
                  </div>
                </div>
              </div>

              {/* COMPLIANCE ALERT SYSTEM */}
              <div style={{
                background: currentForm.compliance_status === 'Non-Compliant' ? 'var(--color-danger-bg)' :
                            currentForm.compliance_status === 'Warning' ? 'var(--color-warning-bg)' : 'var(--color-compliant-bg)',
                border: `1px solid ${
                  currentForm.compliance_status === 'Non-Compliant' ? 'var(--color-danger-border)' :
                  currentForm.compliance_status === 'Warning' ? 'var(--color-warning-border)' : 'var(--color-compliant-border)'
                }`,
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                marginBottom: '1.5rem',
                transition: 'all 0.3s ease'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {currentForm.compliance_status === 'Non-Compliant' && <AlertOctagon className="pulse-active" color="var(--color-danger)" size={20} />}
                    {currentForm.compliance_status === 'Warning' && <AlertTriangle color="var(--color-warning)" size={20} />}
                    {currentForm.compliance_status === 'Compliant' && <CheckCircle2 color="var(--color-compliant)" size={20} />}
                    <h4 style={{
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      color: currentForm.compliance_status === 'Non-Compliant' ? 'var(--color-danger)' :
                             currentForm.compliance_status === 'Warning' ? 'var(--color-warning)' : 'var(--color-compliant)'
                    }}>
                      Regulatory Compliance Check
                    </h4>
                  </div>
                  <span className={`badge ${
                    currentForm.compliance_status === 'Non-Compliant' ? 'badge-danger' :
                    currentForm.compliance_status === 'Warning' ? 'badge-warning' : 'badge-compliant'
                  }`}>
                    {currentForm.compliance_status}
                  </span>
                </div>
                <p style={{
                  fontSize: '0.8rem',
                  lineHeight: '1.4',
                  color: currentForm.compliance_status === 'Non-Compliant' ? '#b91c1c' :
                         currentForm.compliance_status === 'Warning' ? '#b45309' : '#047857'
                }}>
                  {currentForm.compliance_notes || 'Run a compliance check to scan the interaction notes for marketing, medical, or advertising safety guidelines.'}
                </p>
              </div>

              {/* CRM DRAFT ACTIONS */}
              <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                <button
                  onClick={handleSaveToCRM}
                  disabled={saving || !currentForm.hcp_name}
                  className="btn btn-primary"
                  style={{ flexGrow: 2, padding: '0.75rem' }}
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="pulse-active" /> Saving Draft...
                    </>
                  ) : (
                    <>
                      <Database size={16} /> Save Interaction to CRM
                    </>
                  )}
                </button>
                <button
                  onClick={handleClearDraft}
                  className="btn btn-secondary"
                  style={{ flexGrow: 1, padding: '0.75rem' }}
                >
                  Clear Draft
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: AI ASSISTANT CHAT */}
          <div className="dashboard-panel glass-panel" style={{ height: '100%' }}>
            <div className="dashboard-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ background: 'var(--primary-light)', padding: '0.375rem', borderRadius: 'var(--radius-sm)' }}>
                  <Sparkles size={18} color="var(--primary)" />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)' }}>HCP CRM Copilot</h2>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Groq LLM Engine • Model: llama-3.1-8b-instant</p>
                </div>
              </div>
              <button
                onClick={handleResetChatHistory}
                className="btn btn-secondary"
                style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}
              >
                Clear Chat
              </button>
            </div>

            {/* Chat message display */}
            <div className="chat-messages-container">
              {chatHistory.map((message) => (
                <div key={message.id} className={`chat-message ${message.role}`}>
                  <div className="message-bubble">
                    {/* Render paragraph texts */}
                    <div style={{ whiteSpace: 'pre-line' }}>{message.content}</div>


                  </div>
                  <div className="message-meta">
                    {message.role === 'user' ? 'Sales Representative' : 'CRM Copilot'} • {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="chat-message assistant">
                  <div className="message-bubble" style={{ display: 'flex', alignItems: 'center', padding: '0.5rem 1rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Thinking</span>
                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
              {error && (
                <div style={{
                  background: 'var(--color-danger-bg)',
                  color: 'var(--color-danger)',
                  border: '1px solid var(--color-danger-border)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  margin: '0 1.5rem'
                }}>
                  <AlertTriangle size={16} />
                  <span>{error}</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>


            {/* Message input bar */}
            <form onSubmit={handleSendMessage} className="chat-input-bar">
              <input
                type="text"
                className="chat-text-input"
                placeholder="Ask Copilot to log, update or audit..."
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !promptText.trim()}
                className="btn btn-primary"
                style={{ padding: '0.75rem' }}
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* SAVED INTERACTIONS DIRECTORY TAB */
        <div className="glass-panel" style={{ borderRadius: 'var(--radius-lg)', flexGrow: 1, display: 'grid', gridTemplateColumns: '350px 1fr', overflow: 'hidden', minHeight: 0 }}>
          {/* List Sidebar */}
          <div style={{ borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', height: '100%', background: '#ffffff' }}>
            <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-color)' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileSpreadsheet size={18} color="var(--primary)" />
                Interaction History
              </h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>List of interactions committed to database</p>
            </div>
            
            <div style={{ overflowY: 'auto', flexGrow: 1, padding: '0.5rem' }}>
              {savedInteractions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <Clock size={32} style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
                  No logged interactions found. Go back to Workspace to log your first meeting.
                </div>
              ) : (
                savedInteractions.map((log) => (
                  <div
                    key={log.id}
                    onClick={() => setSelectedSavedInteraction(log)}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${selectedSavedInteraction?.id === log.id ? 'var(--primary)' : 'var(--border-color)'}`,
                      backgroundColor: selectedSavedInteraction?.id === log.id ? 'var(--primary-light)' : 'transparent',
                      cursor: 'pointer',
                      marginBottom: '0.5rem',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-main)' }}>{log.hcp_name || 'Unnamed Doctor'}</h4>
                      <span className={`badge ${
                        log.compliance_status === 'Non-Compliant' ? 'badge-danger' :
                        log.compliance_status === 'Warning' ? 'badge-warning' : 'badge-compliant'
                      }`} style={{ fontSize: '0.6rem', padding: '0.1rem 0.375rem' }}>
                        {log.compliance_status}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.5rem' }}>
                      <MapPin size={12} /> {log.hospital_clinic || 'Location unspecified'}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      <span>Date: {log.interaction_date || 'N/A'}</span>
                      <button
                        onClick={(e) => handleDeleteLog(log.id, e)}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--color-danger)' }}
                        title="Delete log"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Details View */}
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#f8fafc' }}>
            {selectedSavedInteraction ? (
              <div style={{ padding: '2rem', overflowY: 'auto', flexGrow: 1 }}>
                {/* Detail Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)' }}>{selectedSavedInteraction.hcp_name}</h2>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.375rem', marginTop: '0.25rem' }}>
                      <MapPin size={14} /> {selectedSavedInteraction.hospital_clinic} • <Calendar size={14} /> Logged Date: {selectedSavedInteraction.interaction_date}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      onClick={() => loadSavedToDraft(selectedSavedInteraction)}
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem 1rem' }}
                    >
                      <RefreshCw size={14} />
                      Load to Draft
                    </button>
                    <button
                      onClick={(e) => handleDeleteLog(selectedSavedInteraction.id, e)}
                      className="btn btn-danger"
                      style={{ padding: '0.5rem 1rem' }}
                    >
                      <Trash2 size={14} />
                      Delete Log
                    </button>
                  </div>
                </div>

                {/* Grid Details */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  {/* Left Column cards */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ background: '#ffffff', borderRadius: 'var(--radius-md)', padding: '1.25rem', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Meeting Analytics</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Products Discussed:</span>
                          <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>{selectedSavedInteraction.products_discussed || 'None'}</p>
                        </div>
                        <div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>HCP Sentiment:</span>
                          <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>{selectedSavedInteraction.sentiment || 'Neutral'}</p>
                        </div>
                        <div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Brochures Shared:</span>
                          <p style={{ fontWeight: 500, fontSize: '0.9rem', color: 'var(--text-main)' }}>{selectedSavedInteraction.brochures_shared || 'None'}</p>
                        </div>
                      </div>
                    </div>

                    <div style={{
                      background: selectedSavedInteraction.compliance_status === 'Non-Compliant' ? 'var(--color-danger-bg)' :
                                  selectedSavedInteraction.compliance_status === 'Warning' ? 'var(--color-warning-bg)' : 'var(--color-compliant-bg)',
                      border: `1px solid ${
                        selectedSavedInteraction.compliance_status === 'Non-Compliant' ? 'var(--color-danger-border)' :
                        selectedSavedInteraction.compliance_status === 'Warning' ? 'var(--color-warning-border)' : 'var(--color-compliant-border)'
                      }`,
                      borderRadius: 'var(--radius-md)',
                      padding: '1.25rem'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        {selectedSavedInteraction.compliance_status === 'Non-Compliant' && <AlertOctagon color="var(--color-danger)" size={18} />}
                        {selectedSavedInteraction.compliance_status === 'Warning' && <AlertTriangle color="var(--color-warning)" size={18} />}
                        {selectedSavedInteraction.compliance_status === 'Compliant' && <CheckCircle2 color="var(--color-compliant)" size={18} />}
                        <h4 style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>Compliance Status</h4>
                      </div>
                      <p style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>{selectedSavedInteraction.compliance_notes}</p>
                    </div>
                  </div>

                  {/* Right Column summaries */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ background: '#ffffff', borderRadius: 'var(--radius-md)', padding: '1.25rem', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Sparkles size={14} color="var(--primary)" /> AI Executive Summary
                      </h4>
                      <p style={{ fontSize: '0.85rem', lineHeight: '1.5', color: 'var(--text-main)', fontStyle: 'italic', background: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                        {selectedSavedInteraction.ai_summary || 'No AI summary generated for this interaction.'}
                      </p>
                    </div>

                    <div style={{ background: '#ffffff', borderRadius: 'var(--radius-md)', padding: '1.25rem', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Action Plan</h4>
                      <p style={{ fontSize: '0.85rem', lineHeight: '1.5', color: 'var(--text-main)' }}>
                        {selectedSavedInteraction.follow_up_needed || 'No follow-up action plan required.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Notes card full width */}
                <div style={{ background: '#ffffff', borderRadius: 'var(--radius-md)', padding: '1.5rem', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
                  <h4 style={{ fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Representative Raw Notes</h4>
                  <p style={{ fontSize: '0.9rem', lineHeight: '1.6', color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>
                    {selectedSavedInteraction.notes || 'No detailed notes provided.'}
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexGrow: 1, color: 'var(--text-muted)', padding: '2rem' }}>
                <ClipboardList size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                <h3>No Record Selected</h3>
                <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Select an interaction from the sidebar history list to view full clinical CRM details.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
