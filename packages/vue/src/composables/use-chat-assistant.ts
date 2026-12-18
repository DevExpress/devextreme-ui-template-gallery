import { ref, type Ref } from 'vue';
import {
  DashboardContext, ConversationMessage, getAIResponse, ALERT_TIMEOUT,
} from './dashboard-ai-service';

interface ChatUser {
  id: string;
  name: string;
}

interface ChatMessage {
  id?: string;
  author: ChatUser;
  text?: string;
  timestamp: Date;
}

interface ChatAlert {
  message: string;
}

interface ChatAssistant {
  isPopupVisible: Ref<boolean>;
  isPinned: Ref<boolean>;
  messages: Ref<ChatMessage[]>;
  typingUsers: Ref<ChatUser[]>;
  alerts: Ref<ChatAlert[]>;
  isProcessing: Ref<boolean>;
  currentUser: ChatUser;
  openPopup: () => void;
  changePopupVisibility: (visible: boolean) => void;
  pinChat: () => void;
  unpinChat: () => void;
  closeChat: () => void;
  resetChat: () => void;
  onPromptClick: (messageText: string) => void;
  onMessageEntered: (event: { message: Partial<ChatMessage> & Pick<ChatMessage, 'text'> }) => void;
}

const currentUser: ChatUser = {
  id: 'current-user',
  name: 'You',
};

const assistantUser: ChatUser = {
  id: 'ai-assistant',
  name: 'AI Assistant',
};

export function useChatAssistant(
  context?: { value: DashboardContext | undefined },
): ChatAssistant {
  const isPopupVisible = ref(false);
  const isPinned = ref(false);
  const messages = ref<ChatMessage[]>([]);
  const typingUsers = ref<ChatUser[]>([]);
  const alerts = ref<ChatAlert[]>([]);
  const isProcessing = ref(false);
  const conversationHistory: ConversationMessage[] = [];

  const submitUserMessage = async (messageDraft: Partial<ChatMessage> & Pick<ChatMessage, 'text'>): Promise<void> => {
    const nextUserMessage: ChatMessage = {
      ...messageDraft,
      id: `user-${Date.now()}`,
      author: currentUser,
      timestamp: new Date(),
    };

    messages.value = [...messages.value, nextUserMessage];
    isProcessing.value = true;
    typingUsers.value = [assistantUser];

    conversationHistory.push({
      role: 'user',
      content: nextUserMessage.text ?? '',
    });

    try {
      const ctx = context?.value;
      const responseText = ctx
        ? await getAIResponse(conversationHistory, ctx)
        : 'Dashboard data is not yet available. Please wait for the data to load.';

      conversationHistory.push({
        role: 'assistant',
        content: responseText,
      });

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        author: assistantUser,
        text: responseText,
        timestamp: new Date(),
      };

      messages.value = [...messages.value, assistantMessage];
    } catch (e) {
      console.error('Chat AI error:', e);
      alerts.value = [{ message: 'Request limit reached, try again in a minute.' }];
      setTimeout(() => { alerts.value = []; }, ALERT_TIMEOUT);

      conversationHistory.pop();
    } finally {
      typingUsers.value = [];
      isProcessing.value = false;
    }
  };

  const openPopup = (): void => {
    isPinned.value = false;
    isPopupVisible.value = true;
  };

  const changePopupVisibility = (visible: boolean): void => {
    isPopupVisible.value = visible;
  };

  const pinChat = (): void => {
    isPopupVisible.value = false;
    isPinned.value = true;
  };

  const unpinChat = (): void => {
    isPinned.value = false;
    isPopupVisible.value = true;
  };

  const closeChat = (): void => {
    isPinned.value = false;
    isPopupVisible.value = false;
  };

  const resetChat = (): void => {
    messages.value = [];
    conversationHistory.length = 0;
    alerts.value = [];
  };

  const onPromptClick = (messageText: string): void => {
    void submitUserMessage({ text: messageText });
  };

  const onMessageEntered = (event: { message: Partial<ChatMessage> & Pick<ChatMessage, 'text'> }): void => {
    void submitUserMessage(event.message);
  };

  return {
    isPopupVisible,
    isPinned,
    messages,
    typingUsers,
    alerts,
    isProcessing,
    currentUser,
    openPopup,
    changePopupVisibility,
    pinChat,
    unpinChat,
    closeChat,
    resetChat,
    onPromptClick,
    onMessageEntered,
  };
}
