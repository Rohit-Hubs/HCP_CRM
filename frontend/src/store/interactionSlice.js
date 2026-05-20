import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_BASE_URL = 'http://localhost:8000/api';

const initialFormState = {
  hcp_name: '',
  hospital_clinic: '',
  interaction_date: '',
  products_discussed: '',
  sentiment: '',
  brochures_shared: '',
  follow_up_needed: '',
  notes: '',
  ai_summary: '',
  compliance_status: 'Compliant',
  compliance_notes: ''
};

// Async thunks for backend integrations

// Send chat message to LangGraph assistant
export const sendChatMessage = createAsyncThunk(
  'interaction/sendMessage',
  async ({ prompt, current_form, history }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          current_form,
          history: history.map(msg => ({
            role: msg.role,
            content: msg.content
          }))
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.detail || 'Failed to communicate with AI');
      }

      const data = await response.json();
      return {
        prompt,
        updatedForm: data.updated_form,
        reply: data.reply,
        toolLogs: data.tool_logs
      };
    } catch (err) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

// Fetch saved interactions from DB
export const fetchInteractions = createAsyncThunk(
  'interaction/fetchInteractions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/interactions`);
      if (!response.ok) {
        throw new Error('Failed to fetch interactions');
      }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Save current interaction draft to DB
export const saveCurrentInteraction = createAsyncThunk(
  'interaction/saveCurrent',
  async (formState, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/interactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formState),
      });

      if (!response.ok) {
        throw new Error('Failed to save interaction');
      }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Delete an interaction from DB
export const deleteInteraction = createAsyncThunk(
  'interaction/delete',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/interactions/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete interaction');
      }
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const interactionSlice = createSlice({
  name: 'interaction',
  initialState: {
    currentForm: { ...initialFormState },
    chatHistory: [
      {
        id: 'welcome',
        role: 'assistant',
        content: "Hello! I am your AI HCP CRM Assistant. Tell me about your interaction today, and I'll populate the CRM form for you. (e.g., 'Today I met Dr Smith at Mayo Clinic and discussed Product X')",
        toolLogs: []
      }
    ],
    savedInteractions: [],
    loading: false,
    saving: false,
    error: null,
    activeTab: 'log' // 'log' or 'list'
  },
  reducers: {
    clearForm: (state) => {
      state.currentForm = { ...initialFormState };
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    resetChat: (state) => {
      state.chatHistory = [
        {
          id: 'welcome',
          role: 'assistant',
          content: "Hello! I am your AI HCP CRM Assistant. Tell me about your interaction today, and I'll populate the CRM form for you.",
          toolLogs: []
        }
      ];
    },
    setFormFields: (state, action) => {
      state.currentForm = { ...state.currentForm, ...action.payload };
    }
  },
  extraReducers: (builder) => {
    builder
      // Chat message thunk
      .addCase(sendChatMessage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false;
        
        // Append user prompt to chat history
        state.chatHistory.push({
          id: `user-${Date.now()}`,
          role: 'user',
          content: action.payload.prompt,
          toolLogs: []
        });
        
        // Append assistant response to chat history
        state.chatHistory.push({
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: action.payload.reply,
          toolLogs: action.payload.toolLogs
        });
        
        // Update form state
        state.currentForm = action.payload.updatedForm;
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'An error occurred';
      })
      
      // Fetch interactions thunk
      .addCase(fetchInteractions.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.savedInteractions = action.payload;
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.error = action.payload || 'Failed to fetch logs';
      })
      
      // Save interaction thunk
      .addCase(saveCurrentInteraction.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(saveCurrentInteraction.fulfilled, (state, action) => {
        state.saving = false;
        // Add to saved list
        state.savedInteractions.unshift(action.payload);
        // Clear current form
        state.currentForm = { ...initialFormState };
        // Switch tab
        state.activeTab = 'list';
      })
      .addCase(saveCurrentInteraction.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || 'Failed to save interaction';
      })

      // Delete interaction
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.savedInteractions = state.savedInteractions.filter(
          item => item.id !== action.payload
        );
      });
  }
});

export const { clearForm, setActiveTab, resetChat, setFormFields } = interactionSlice.actions;
export default interactionSlice.reducer;
