import { useState, useRef, useEffect } from 'react';
import './AIAssistant.css';

/**
 * AI response logic — separated so it can be swapped for an API call later.
 * To connect to a real AI API, replace this function with an async fetch call.
 */
function getAIResponse(message) {
  const msg = message.toLowerCase();

  const hasMatch = (keywords) => {
    return keywords.some((kw) => {
      if (kw.includes(' ')) {
        return msg.includes(kw);
      }
      const regex = new RegExp(`\\b${kw}\\b`, 'i');
      return regex.test(msg);
    });
  };

  const responseCategories = [
    {
      name: 'plumbing',
      keywords: ['water', 'leak', 'leakage', 'plumbing', 'pipe', 'tap', 'sink', 'flush', 'drain', 'overflow'],
      response:
        '🚰 **Water & Plumbing Issue:**\n\nFor water leakage, pipe bursts, or plumbing issues in classrooms, labs, or hostels:\n\n1. Go to **Report Issue** in the left sidebar.\n2. Select category **"Plumbing"**.\n3. Enter the exact campus location (e.g. Classroom 204, Block B).\n4. Set priority to **"High"** or **"Urgent"** for immediate repair.\n5. Click Submit Report.\n\nOur campus maintenance team will be dispatched promptly!',
    },
    {
      name: 'electrical',
      keywords: ['light', 'lights', 'electricity', 'electrical', 'power', 'fan', 'fans', 'ac', 'socket', 'plug', 'switch', 'flicker', 'short circuit'],
      response:
        '💡 **Electrical Issue:**\n\nFor non-working lights, power outages, broken fans/AC, or electrical hazards:\n\n1. Go to **Report Issue** in the sidebar.\n2. Select category **"Electrical"**.\n3. Enter your classroom or location details.\n4. Set the priority level and submit your report.\n\nIf there is an active spark or electrical hazard, please inform Campus Security immediately (ext. 1111).',
    },
    {
      name: 'wifi',
      keywords: ['wifi', 'wi-fi', 'internet', 'network', 'connect', 'connection', 'lan', 'router'],
      response:
        '📶 **WiFi & Network Support:**\n\n**Network Name:** CampusNet-5G\n**Coverage:** Academic blocks, library, and hostels\n\n**Quick Troubleshooting:**\n1. Connect using your Student ID and portal password.\n2. Try forgetting the network and reconnecting.\n3. Clear your browser cache.\n\nIf the issue persists, submit an **"IT/Network"** report via the Report Issue page or contact IT Support at ext. 1234.',
    },
    {
      name: 'report_guide',
      keywords: ['report', 'complaint', 'issue', 'problem', 'how to report', 'submit report', 'register complaint'],
      response:
        '📢 **How to Report a Campus Issue:**\n\n1. Click **"Report Issue"** in the left sidebar.\n2. Enter the issue title and select the relevant category (Electrical, Plumbing, Cleanliness, IT, etc.).\n3. Specify your campus location (e.g. Block A, Room 204).\n4. Set priority (Low, Medium, High, Urgent).\n5. Upload an image (optional) and click **Submit Report**.\n\nYou can track real-time resolution progress in **"My Complaints"**!',
    },
    {
      name: 'library',
      keywords: ['library', 'book', 'books', 'reading', 'borrow', 'journal', 'study room'],
      response:
        '📚 **Library Hours & Services:**\n\n**Opening Timings:**\n• Monday–Friday: 8:00 AM – 9:00 PM\n• Saturday: 9:00 AM – 5:00 PM\n• Sunday: Closed\n\nDigital resources and e-journals are available 24/7 on the campus portal. You can also reserve quiet study rooms online!',
    },
    {
      name: 'cafeteria',
      keywords: ['cafeteria', 'canteen', 'food', 'lunch', 'breakfast', 'dinner', 'mess', 'snack', 'eating', 'meal'],
      response:
        "🍽️ **Cafeteria & Dining Services:**\n\n**Timings:**\n• Breakfast: 7:30 AM – 9:30 AM\n• Lunch: 12:00 PM – 2:00 PM\n• Evening Snacks: 4:00 PM – 5:30 PM\n• Dinner: 7:00 PM – 9:00 PM\n\nDaily menus and special thali items are updated on the campus portal board.",
    },
    {
      name: 'academic',
      keywords: ['exam', 'exams', 'test', 'tests', 'quiz', 'grade', 'grades', 'result', 'academic', 'marks', 'syllabus', 'timetable', 'course'],
      response:
        '📝 **Academic & Exam Schedule:**\n\n• Mid-Semester Exams: October 10–18, 2026\n• End-Semester Exams: December 5–20, 2026\n\nResults and exam schedules are posted on the Student Portal. For academic queries, visit the Academic Office (Admin Block, Room 201).',
    },
    {
      name: 'hostel',
      keywords: ['hostel', 'hostels', 'dorm', 'dormitory', 'accommodation', 'hostel room', 'warden'],
      response:
        '🏠 **Hostel Information:**\n\n• Boys Hostels: Blocks H1–H4\n• Girls Hostels: Blocks H5–H7\n• Visiting Hours: 4:00 PM – 7:00 PM (Weekdays), 10:00 AM – 7:00 PM (Weekends)\n\nFor hostel maintenance or facility issues, submit a ticket via the **Report Issue** page.',
    },
    {
      name: 'fee',
      keywords: ['fee', 'fees', 'tuition', 'payment', 'scholarship', 'finance', 'dues'],
      response:
        '💰 **Fee & Payment Info:**\n\nFee Portal: fees.campus.edu\nAccepted Payment Modes: UPI, Net Banking, Credit/Debit Card\n\nFor scholarship applications or fee queries, visit the Financial Aid Office (Admin Block, Room 102).',
    },
    {
      name: 'sports',
      keywords: ['sports', 'gym', 'fitness', 'ground', 'pool', 'court', 'badminton', 'football'],
      response:
        '🏀 **Sports & Gym Facilities:**\n\n• Gym Hours: 6:00 AM – 9:00 PM\n• Sports Grounds: 5:00 AM – 7:00 PM\n• Swimming Pool: 10:00 AM – 6:00 PM\n\nEquipment can be checked out at the Sports Complex counter with your Student ID.',
    },
    {
      name: 'support',
      keywords: ['emergency', 'medical', 'doctor', 'helpdesk', 'security', 'contact', 'number', 'helpline', 'police'],
      response:
        '🆘 **Campus Emergency & Contacts:**\n\n• General Helpdesk: ext. 1000\n• IT Support: ext. 1234\n• Campus Security: ext. 1111\n• Medical Emergency: ext. 9999\n• Student Counseling: ext. 2222',
    },
    {
      name: 'greetings',
      keywords: ['hello', 'hi', 'hey', 'greetings', 'morning', 'afternoon', 'evening'],
      response:
        "👋 Hello! I'm your CampusCare AI Assistant. How can I help you today?\n\nYou can ask me about:\n• 🚰 Water leaks & plumbing repairs\n• 💡 Electrical issues\n• 📶 WiFi connection help\n• 📚 Library & Cafeteria timings\n• 🏠 Hostel details\n• 📝 Exams & Academic schedule",
    },
    {
      name: 'thanks',
      keywords: ['thank', 'thanks', 'thx', 'appreciated'],
      response:
        "You're very welcome! 😊 Glad I could help. Let me know if you need assistance with any other campus services!",
    },
  ];

  for (const cat of responseCategories) {
    if (hasMatch(cat.keywords)) {
      return cat.response;
    }
  }

  return "🤔 I'm not sure about that specific query. I can assist with:\n\n• 🚰 Water leaks & plumbing problems\n• 💡 Electrical issues\n• 📶 WiFi connection help\n• 📚 Library hours & books\n• 🍽️ Cafeteria schedules\n• 📝 Exam dates & academic info\n• 🏠 Hostel guidelines\n• 🆘 Emergency contacts\n\nTo report a physical issue on campus, click **Report Issue** in the left menu!";
}

function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "👋 Hi! I'm your CampusCare AI Assistant. I can help you find information about campus services, report issues, or answer questions about facilities.\n\nTry asking me about the library, cafeteria, WiFi, exams, or anything campus-related!",
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: input.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    const userInput = input;
    setInput('');

    // Simulate typing delay
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        sender: 'ai',
        text: getAIResponse(userInput),
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setMessages((prev) => [...prev, aiResponse]);
    }, 600);
  };

  const quickQuestions = [
    '📚 Library hours',
    '🍽️ Cafeteria timings',
    '📶 WiFi help',
    '📢 How to report',
    '🆘 Emergency contacts',
  ];

  const handleQuickQuestion = (q) => {
    const text = q.replace(/^..\s/, '');
    setInput(text);
  };

  /**
   * Renders message text with basic **bold** markdown support.
   */
  const renderText = (text) => {
    return text.split('\n').map((line, i) => (
      <span key={i}>
        {line.split(/\*\*(.*?)\*\*/).map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )}
        {i < text.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  return (
    <div className="ai-page">
      <div className="chat-container">
        <div className="chat-header">
          <div className="chat-header-info">
            <div className="ai-avatar">🤖</div>
            <div>
              <h2>CampusCare AI</h2>
              <span className="online-status">● Online</span>
            </div>
          </div>
        </div>

        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.sender}`}>
              {msg.sender === 'ai' && <div className="msg-avatar">🤖</div>}
              <div className="msg-content">
                <div className="msg-bubble">{renderText(msg.text)}</div>
                <span className="msg-time">{msg.time}</span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="quick-questions">
          {quickQuestions.map((q, i) => (
            <button key={i} onClick={() => handleQuickQuestion(q)}>
              {q}
            </button>
          ))}
        </div>

        <form className="chat-input" onSubmit={sendMessage}>
          <input
            type="text"
            placeholder="Ask me anything about campus..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={!input.trim()}>
            Send ➤
          </button>
        </form>
      </div>
    </div>
  );
}

export default AIAssistant;
