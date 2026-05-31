import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ThreadSidebar } from './components/ThreadSidebar';
import type { Thread } from './components/ThreadSidebar';
import { ChatCanvas } from './components/ChatCanvas';
import type { ChatMessage } from './components/ChatCanvas';
import { PipelineInspector } from './components/PipelineInspector';
import type { PerformanceMetrics, PipelineStep, ApiTransactionLog } from './components/PipelineInspector';
import { Footer } from './components/Footer';

// LocalStorage Keys
const STORAGE_KEYS = {
  BACKEND_URL: 'aether_backend_url',
  HEALTH_PATH: 'aether_health_path',
  AGENT_PATH: 'aether_agent_path',
  THREADS: 'aether_threads',
  ACTIVE_THREAD_ID: 'aether_active_thread_id',
  CHAT_HISTORY: 'aether_chat_history',
  HEADERS: 'aether_headers',
  PAYLOAD_TEMPLATE: 'aether_payload_template',
  TRANSACTIONS: 'aether_transactions',
};

const DEFAULT_TEMPLATE = `{
  "message": "{{message}}",
  "thread_id": "{{thread_id}}"
}`;

function App() {
  // --- STATE SYSTEM ---
  const [backendUrl, setBackendUrlState] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.BACKEND_URL) || 'http://localhost:8000';
  });
  const [healthPath, setHealthPathState] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.HEALTH_PATH) || '/';
  });
  const [agentPath, setAgentPathState] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.AGENT_PATH) || '/chat';
  });

  const [headers, setHeadersState] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HEADERS);
    return saved ? JSON.parse(saved) : {};
  });

  const [payloadTemplate, setPayloadTemplateState] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.PAYLOAD_TEMPLATE) || DEFAULT_TEMPLATE;
  });

  const [threads, setThreads] = useState<Thread[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THREADS);
    return saved ? JSON.parse(saved) : [];
  });

  const [activeThreadId, setActiveThreadIdState] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_THREAD_ID) || null;
  });

  const [chatHistory, setChatHistory] = useState<Record<string, ChatMessage[]>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
    return saved ? JSON.parse(saved) : {};
  });

  const [transactions, setTransactions] = useState<ApiTransactionLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return saved ? JSON.parse(saved) : [];
  });

  // --- UI/DIAGNOSTIC STATE ---
  const [healthStatus, setHealthStatus] = useState<'connected' | 'latency' | 'offline' | 'unknown'>('unknown');
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [healthChecking, setHealthChecking] = useState(false);
  const [sending, setSending] = useState(false);

  // Inspector Metrics & Steps
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    latency: null,
    statusCode: null,
    payloadSize: null,
  });

  const [rawResponse, setRawResponse] = useState<any>(null);

  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([
    { name: 'Request Payload', description: 'Validate and compile JSON template', status: 'idle' },
    { name: 'Connection Check', description: 'Resolve DNS and verify endpoint ping', status: 'idle' },
    { name: 'Agent Execution', description: 'Execute backend agent orchestration node', status: 'idle' },
    { name: 'Formulate Answer', description: 'Parse LLM output and return JSON', status: 'idle' },
  ]);

  // --- LOCALSTORAGE SYNC EFFECT ---
  const setBackendUrl = (url: string) => {
    setBackendUrlState(url);
    localStorage.setItem(STORAGE_KEYS.BACKEND_URL, url);
  };
  const setHealthPath = (path: string) => {
    setHealthPathState(path);
    localStorage.setItem(STORAGE_KEYS.HEALTH_PATH, path);
  };
  const setAgentPath = (path: string) => {
    setAgentPathState(path);
    localStorage.setItem(STORAGE_KEYS.AGENT_PATH, path);
  };
  const setHeaders = (newHeaders: Record<string, string>) => {
    setHeadersState(newHeaders);
    localStorage.setItem(STORAGE_KEYS.HEADERS, JSON.stringify(newHeaders));
  };
  const setPayloadTemplate = (template: string) => {
    setPayloadTemplateState(template);
    localStorage.setItem(STORAGE_KEYS.PAYLOAD_TEMPLATE, template);
  };
  const setActiveThreadId = (id: string | null) => {
    setActiveThreadIdState(id);
    if (id) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_THREAD_ID, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_THREAD_ID);
    }
  };

  // Sync complex items whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.THREADS, JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  // --- HEALTH PING SYSTEM ---
  const checkHealth = useCallback(async () => {
    if (!backendUrl) return;
    setHealthChecking(true);
    const start = performance.now();
    
    // Clean up trailing slash and append path
    const sanitizedUrl = backendUrl.replace(/\/$/, '');
    const target = `${sanitizedUrl}${healthPath}`;

    try {
      const response = await fetch(target, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          ...headers
        },
        mode: 'cors',
      });

      const end = performance.now();
      const latency = Math.round(end - start);
      setPingMs(latency);

      if (response.ok) {
        if (latency > 450) {
          setHealthStatus('latency');
        } else {
          setHealthStatus('connected');
        }
      } else {
        setHealthStatus('offline');
      }
    } catch (err) {
      setHealthStatus('offline');
      setPingMs(null);
    } finally {
      setHealthChecking(false);
    }
  }, [backendUrl, healthPath, headers]);

  // Autopolling health check every 10 seconds
  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, [checkHealth]);

  // --- THREAD API HANDLERS ---
  const createThread = (customId?: string) => {
    const id = customId || `thread_${Math.random().toString(36).substring(2, 9)}_${Date.now().toString().slice(-4)}`;
    const newThread: Thread = {
      id,
      name: customId ? `Session: ${customId}` : `Test Suite #${threads.length + 1}`,
      createdAt: Date.now(),
    };
    
    setThreads(prev => [newThread, ...prev]);
    setActiveThreadId(id);
    
    // Initialize chat array for this thread
    setChatHistory(prev => ({
      ...prev,
      [id]: [],
    }));
  };

  const deleteThread = (id: string) => {
    setThreads(prev => prev.filter(t => t.id !== id));
    
    // Clean history
    const updatedHistory = { ...chatHistory };
    delete updatedHistory[id];
    setChatHistory(updatedHistory);

    if (activeThreadId === id) {
      const remaining = threads.filter(t => t.id !== id);
      setActiveThreadId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const renameThread = (id: string, newName: string) => {
    setThreads(prev =>
      prev.map(t => (t.id === id ? { ...t, name: newName } : t))
    );
  };

  const clearMessages = () => {
    if (!activeThreadId) return;
    setChatHistory(prev => ({
      ...prev,
      [activeThreadId]: [],
    }));
    setRawResponse(null);
    setMetrics({ latency: null, statusCode: null, payloadSize: null });
    resetPipelineSteps();
  };

  const clearLogs = () => {
    setTransactions([]);
  };

  const resetPipelineSteps = (activeIdx: number = -1) => {
    setPipelineSteps(prev =>
      prev.map((step, idx) => {
        if (idx < activeIdx) return { ...step, status: 'success' };
        if (idx === activeIdx) return { ...step, status: 'active' };
        return { ...step, status: 'idle' };
      })
    );
  };

  // Auto-initialize first thread if none exist
  useEffect(() => {
    if (threads.length === 0) {
      createThread();
    } else if (!activeThreadId) {
      setActiveThreadId(threads[0].id);
    }
  }, [threads]);

  // --- SEND MESSAGE API CLIENT ---
  const sendMessage = async (text: string) => {
    if (!activeThreadId) return;

    // 1. Add User Message to local state
    const userMsg: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: Date.now(),
    };

    setChatHistory(prev => ({
      ...prev,
      [activeThreadId]: [...(prev[activeThreadId] || []), userMsg],
    }));

    setSending(true);
    setRawResponse(null);
    
    // Stepper: 0 -> Request Payload (active)
    resetPipelineSteps(0);

    // 2. Prepare HTTP Payload
    let payloadBody = '';
    try {
      // Escape inputs safely for double-bracket template replacement
      const safeMessage = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
      const safeThread = activeThreadId.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

      payloadBody = payloadTemplate
        .replace('{{message}}', safeMessage)
        .replace('{{thread_id}}', safeThread);

      // Validate template structure JSON
      JSON.parse(payloadBody);
    } catch (err: any) {
      // Trigger failed step
      setPipelineSteps(prev =>
        prev.map((s, idx) => (idx === 0 ? { ...s, status: 'failed' } : s))
      );
      
      const errMsg: ChatMessage = {
        id: `msg_agent_${Date.now()}`,
        sender: 'agent',
        text: `⚠️ Request Schema Compile Error: ${err.message}. Please check your Request Schema JSON format in the drawer.`,
        timestamp: Date.now(),
      };
      setChatHistory(prev => ({
        ...prev,
        [activeThreadId]: [...(prev[activeThreadId] || []), errMsg],
      }));
      setSending(false);
      return;
    }

    // Stepper: 1 -> Connection Check (active)
    resetPipelineSteps(1);

    const start = performance.now();
    const sanitizedUrl = backendUrl.replace(/\/$/, '');
    const target = `${sanitizedUrl}${agentPath}`;

    try {
      // Stepper: 2 -> Agent Execution (active)
      setTimeout(() => resetPipelineSteps(2), 250);

      const response = await fetch(target, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: payloadBody,
        mode: 'cors',
      });

      const end = performance.now();
      const latency = Math.round(end - start);

      // Stepper: 3 -> Formulate Answer (active)
      resetPipelineSteps(3);

      const rawText = await response.text();
      const payloadSize = new Blob([rawText]).size;
      
      let parsedJson: any = null;
      let replyText = '';

      try {
        parsedJson = JSON.parse(rawText);
        setRawResponse(parsedJson);

        // Smart parser heuristics for typical FastAPI agent patterns
        if (parsedJson.response) {
          replyText = parsedJson.response;
        } else if (parsedJson.output) {
          replyText = parsedJson.output;
        } else if (parsedJson.message) {
          replyText = parsedJson.message;
        } else if (parsedJson.content) {
          replyText = parsedJson.content;
        } else if (parsedJson.messages && Array.isArray(parsedJson.messages) && parsedJson.messages.length > 0) {
          // Look for last AI message in LangGraph-like list
          const lastMsg = parsedJson.messages[parsedJson.messages.length - 1];
          replyText = lastMsg.content || lastMsg.text || JSON.stringify(lastMsg);
        } else {
          // Stringify fully if schema is generic
          replyText = JSON.stringify(parsedJson, null, 2);
        }
      } catch {
        // Fallback if not JSON
        replyText = rawText || `Server returned empty response with status ${response.status}`;
        setRawResponse({ rawText });
      }

      // Populate metrics state
      const currentMetrics: PerformanceMetrics = {
        latency,
        statusCode: response.status,
        payloadSize,
      };
      setMetrics(currentMetrics);

      // Log transaction
      const txLog: ApiTransactionLog = {
        timestamp: Date.now(),
        endpoint: agentPath,
        method: 'POST',
        statusCode: response.status,
        latency,
      };
      setTransactions(prev => [txLog, ...prev]);

      // Complete all steps successfully
      setPipelineSteps(prev => prev.map(s => ({ ...s, status: 'success' })));

      // Add Agent reply
      const agentMsg: ChatMessage = {
        id: `msg_agent_${Date.now()}`,
        sender: 'agent',
        text: replyText,
        timestamp: Date.now(),
        payload: parsedJson,
      };

      setChatHistory(prev => ({
        ...prev,
        [activeThreadId]: [...(prev[activeThreadId] || []), agentMsg],
      }));

    } catch (err: any) {
      const end = performance.now();
      const latency = Math.round(end - start);

      setMetrics({
        latency,
        statusCode: 0,
        payloadSize: 0,
      });

      // Mark execution step as failed
      setPipelineSteps(prev =>
        prev.map((s, idx) => (idx === 2 ? { ...s, status: 'failed' } : s))
      );
      // Detect CORS preflight failures specifically
      const isCorsError =
        err instanceof TypeError &&
        (err.message.includes('Failed to fetch') ||
         err.message.includes('NetworkError') ||
         err.message.includes('Network request failed'));

      const corsFixSnippet = `from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)`;

      const errText = isCorsError
        ? `🚫 CORS Preflight Blocked!\n\nYour browser sent an OPTIONS preflight request to ${target}, but the server rejected it (likely 405 Method Not Allowed).\n\nThis happens because your FastAPI backend does not have CORSMiddleware configured.\n\n✅ FIX — Add this to your FastAPI app (right after app = FastAPI()):\n\n${corsFixSnippet}\n\nThen restart your FastAPI server and try again.`
        : `❌ Pipeline Connection Failure: Failed to connect to backend endpoint.\n\nDetails: ${err.message}.\n\nEnsure your FastAPI host is running and CORS origins are configured properly.`;

      const errMsg: ChatMessage = {
        id: `msg_agent_${Date.now()}`,
        sender: 'agent',
        text: errText,
        timestamp: Date.now(),
      };

      setChatHistory(prev => ({
        ...prev,
        [activeThreadId]: [...(prev[activeThreadId] || []), errMsg],
      }));
    } finally {
      setSending(false);
    }
  };

  const activeMessages = activeThreadId ? chatHistory[activeThreadId] || [] : [];

  return (
    <div style={styles.appContainer}>
      {/* 1. Dashboard Top Bar */}
      <Header
        backendUrl={backendUrl}
        setBackendUrl={setBackendUrl}
        healthStatus={healthStatus}
        pingMs={pingMs}
        checkHealth={checkHealth}
        healthChecking={healthChecking}
        healthPath={healthPath}
        setHealthPath={setHealthPath}
        agentPath={agentPath}
        setAgentPath={setAgentPath}
      />

      {/* 2. Middle Panels Panel */}
      <main style={styles.mainWorkspace}>
        {/* Left Sidebar: Threads list & headers */}
        <ThreadSidebar
          threads={threads}
          activeThreadId={activeThreadId}
          setActiveThreadId={setActiveThreadId}
          createThread={createThread}
          deleteThread={deleteThread}
          renameThread={renameThread}
          headers={headers}
          setHeaders={setHeaders}
        />

        {/* Center Canvas: Interactive chat interface */}
        <ChatCanvas
          messages={activeMessages}
          sendMessage={sendMessage}
          clearMessages={clearMessages}
          sending={sending}
          activeThreadId={activeThreadId}
          payloadTemplate={payloadTemplate}
          setPayloadTemplate={setPayloadTemplate}
        />

        {/* Right Sidebar: Pipeline visualizer & logs */}
        <PipelineInspector
          metrics={metrics}
          steps={pipelineSteps}
          rawResponse={rawResponse}
          transactions={transactions}
          clearLogs={clearLogs}
        />
      </main>

      {/* 3. Global Footer */}
      <Footer />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  appContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    width: '100vw',
    backgroundColor: 'var(--bg-primary)',
    overflow: 'hidden',
  },
  mainWorkspace: {
    display: 'flex',
    flexDirection: 'row',
    flex: 1,
    overflow: 'hidden',
  },
};

export default App;
