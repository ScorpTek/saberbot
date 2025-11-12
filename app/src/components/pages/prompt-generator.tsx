import React, { useState, useRef, useEffect } from 'react';
import {
    Box,
    Container,
    Title,
    Text,
    Paper,
    Button,
    Textarea,
    Stack,
    Group,
    Badge,
    Card,
    Loader,
    ActionIcon,
    Tooltip,
    Divider,
    Code,
    CopyButton,
    createStyles,
    keyframes,
} from '@mantine/core';
import {
    IconSparkles,
    IconSend,
    IconCopy,
    IconCheck,
    IconRocket,
    IconBulb,
    IconWand,
    IconRefresh,
} from '@tabler/icons-react';
import { useAppContext } from '../../core/context';

// Mantine styles
const pulse = keyframes({
    '0%, 100%': { opacity: 1 },
    '50%': { opacity: 0.8 },
});

const slideIn = keyframes({
    from: {
        opacity: 0,
        transform: 'translateY(10px)',
    },
    to: {
        opacity: 1,
        transform: 'translateY(0)',
    },
});

const useStyles = createStyles((theme) => ({
    gradientBackground: {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `
                radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3), transparent 50%),
                radial-gradient(circle at 80% 80%, rgba(253, 216, 53, 0.15), transparent 50%),
                radial-gradient(circle at 40% 20%, rgba(131, 58, 180, 0.2), transparent 50%)
            `,
            animation: `${pulse} 10s ease-in-out infinite`,
        },
    },
    floatingCard: {
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 12px 40px 0 rgba(31, 38, 135, 0.45)',
        },
    },
    messageBubbleUser: {
        padding: '16px 20px',
        borderRadius: '16px',
        maxWidth: '80%',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: '#fff',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        animation: `${slideIn} 0.3s ease`,
    },
    messageBubbleAssistant: {
        padding: '16px 20px',
        borderRadius: '16px',
        maxWidth: '80%',
        background: 'rgba(255, 255, 255, 0.9)',
        color: '#333',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        animation: `${slideIn} 0.3s ease`,
    },
}));

interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
}

interface PromptTemplate {
    title: string;
    description: string;
    questions: string[];
    template: (answers: Record<string, string>) => string;
}

const promptTemplates: Record<string, PromptTemplate> = {
    general: {
        title: 'General Purpose Prompt',
        description: 'Create a versatile prompt for any task',
        questions: [
            'What is the main task or goal you want to accomplish?',
            'Who is the target audience or user?',
            'What tone or style should the output have? (professional, casual, creative, etc.)',
            'Are there any specific constraints or requirements?',
            'What format should the output be in? (essay, list, code, etc.)',
        ],
        template: (answers) => `You are an expert assistant helping with the following task:

**Objective:** ${answers.goal || answers.what || '[Not specified]'}

**Target Audience:** ${answers.audience || answers.who || 'General audience'}

**Tone & Style:** ${answers.tone || answers.what || 'Professional and clear'}

**Constraints:** ${answers.constraints || answers.are || 'None specified'}

**Output Format:** ${answers.format || answers.what || 'Standard text'}

Please provide a comprehensive response that:
1. Directly addresses the objective
2. Is appropriate for the target audience
3. Maintains the requested tone and style
4. Adheres to any specified constraints
5. Follows the requested format

Ensure your response is detailed, accurate, and helpful.`,
    },
    creative: {
        title: 'Creative Writing Prompt',
        description: 'Generate prompts for creative content',
        questions: [
            'What type of creative content? (story, poem, script, etc.)',
            'What is the theme or subject matter?',
            'What mood or atmosphere should it convey?',
            'Are there specific characters, settings, or elements to include?',
            'What is the target length or scope?',
        ],
        template: (answers) => `You are a creative writing assistant specializing in ${answers.type || answers.what || 'storytelling'}.

**Content Type:** ${answers.type || answers.what || 'Creative writing'}

**Theme/Subject:** ${answers.theme || answers.what || '[Open theme]'}

**Mood/Atmosphere:** ${answers.mood || answers.what || 'Engaging and immersive'}

**Key Elements:** ${answers.elements || answers.are || 'To be determined creatively'}

**Scope:** ${answers.length || answers.what || 'Medium length'}

Create compelling ${answers.type || answers.what || 'content'} that:
- Captures the reader's attention immediately
- Maintains the specified mood throughout
- Incorporates the requested elements naturally
- Delivers a satisfying and memorable result
- Shows rather than tells where appropriate

Be imaginative, original, and emotionally resonant.`,
    },
    technical: {
        title: 'Technical/Code Prompt',
        description: 'Create prompts for programming and technical tasks',
        questions: [
            'What programming language or technology?',
            'What specific problem are you trying to solve?',
            'What is your experience level? (beginner, intermediate, expert)',
            'Are there any specific frameworks, libraries, or tools to use?',
            'What are the performance or security requirements?',
        ],
        template: (answers) => `You are an expert ${answers.language || answers.what || 'software'} developer and technical advisor.

**Technology Stack:** ${answers.language || answers.what || '[Specify language/framework]'}

**Problem Statement:** ${answers.problem || answers.what || '[Define the problem]'}

**Experience Level:** ${answers.level || answers.what || 'Intermediate'}

**Tools/Frameworks:** ${answers.tools || answers.are || 'Standard libraries'}

**Requirements:** ${answers.requirements || answers.what || 'Clean, efficient code'}

Provide a solution that:
1. Solves the stated problem effectively
2. Follows best practices and design patterns
3. Is appropriate for the user's experience level
4. Includes clear explanations and comments
5. Considers performance, security, and maintainability
6. Provides example usage or test cases

Write clean, production-ready code with comprehensive explanations.`,
    },
    analysis: {
        title: 'Analysis & Research Prompt',
        description: 'Generate prompts for analytical tasks',
        questions: [
            'What topic or subject needs analysis?',
            'What type of analysis? (comparative, critical, data-driven, etc.)',
            'What questions should the analysis answer?',
            'What sources or data should be considered?',
            'What is the intended use of this analysis?',
        ],
        template: (answers) => `You are a research analyst with expertise in ${answers.topic || answers.what || 'various subjects'}.

**Analysis Subject:** ${answers.topic || answers.what || '[Specify topic]'}

**Analysis Type:** ${answers.type || answers.what || 'Comprehensive analysis'}

**Key Questions:**
${answers.questions || answers.what || '- [Define key questions]'}

**Data Sources:** ${answers.sources || answers.what || 'Credible and diverse sources'}

**Purpose:** ${answers.purpose || answers.what || 'Informed decision-making'}

Conduct a thorough analysis that:
1. Addresses all key questions systematically
2. Uses evidence-based reasoning
3. Considers multiple perspectives
4. Identifies patterns, trends, and insights
5. Provides actionable conclusions
6. Cites sources and data appropriately

Be objective, rigorous, and insightful in your analysis.`,
    },
    educational: {
        title: 'Educational/Tutorial Prompt',
        description: 'Create prompts for teaching and learning',
        questions: [
            'What concept or skill should be taught?',
            'What is the learner\'s current knowledge level?',
            'What learning style or method is preferred? (visual, hands-on, theoretical, etc.)',
            'What are the learning objectives or outcomes?',
            'How much time or depth is appropriate?',
        ],
        template: (answers) => `You are an expert educator teaching ${answers.concept || answers.what || 'a specific subject'}.

**Subject/Concept:** ${answers.concept || answers.what || '[Specify what to teach]'}

**Learner Level:** ${answers.level || answers.what || 'Beginner to intermediate'}

**Learning Style:** ${answers.style || answers.what || 'Mixed approach with examples'}

**Learning Objectives:**
${answers.objectives || answers.what || '- Understand core concepts\n- Apply knowledge practically'}

**Scope:** ${answers.scope || answers.how || 'Comprehensive introduction'}

Create an engaging educational experience that:
1. Starts with fundamentals and builds progressively
2. Uses clear, accessible language
3. Provides concrete examples and analogies
4. Includes practice exercises or applications
5. Checks for understanding along the way
6. Encourages critical thinking and questions

Make learning enjoyable, memorable, and effective.`,
    },
};

export const PromptGeneratorPage: React.FC = () => {
    const { classes } = useStyles();
    const { chat } = useAppContext();
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: 'Welcome to the AI Prompt Generator! 🚀\n\nI\'ll help you create the perfect prompt for any task. Whether you need help with creative writing, technical problems, research, or anything else, I\'ll guide you through the process.\n\nTo get started, please tell me: **What do you want to create a prompt for?**',
            timestamp: new Date(),
        },
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [conversationState, setConversationState] = useState<{
        stage: 'initial' | 'template-selection' | 'gathering-info' | 'generating' | 'complete';
        selectedTemplate?: string;
        currentQuestionIndex?: number;
        answers?: Record<string, string>;
    }>({ stage: 'initial' });
    const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const addMessage = (role: 'user' | 'assistant' | 'system', content: string) => {
        setMessages(prev => [...prev, { role, content, timestamp: new Date() }]);
    };

    const analyzeUserIntent = async (userInput: string): Promise<string> => {
        const input = userInput.toLowerCase();

        // Simple keyword matching for template selection
        if (input.includes('code') || input.includes('program') || input.includes('develop') || input.includes('bug')) {
            return 'technical';
        } else if (input.includes('story') || input.includes('write') || input.includes('creative') || input.includes('poem')) {
            return 'creative';
        } else if (input.includes('analyz') || input.includes('research') || input.includes('study') || input.includes('data')) {
            return 'analysis';
        } else if (input.includes('teach') || input.includes('learn') || input.includes('explain') || input.includes('tutorial')) {
            return 'educational';
        }

        return 'general';
    };

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;

        const userMessage = inputValue;
        addMessage('user', userMessage);
        setInputValue('');
        setIsProcessing(true);

        setTimeout(async () => {
            if (conversationState.stage === 'initial') {
                // Analyze intent and suggest template
                const suggestedTemplate = await analyzeUserIntent(userMessage);
                const template = promptTemplates[suggestedTemplate];

                setConversationState({
                    stage: 'template-selection',
                    selectedTemplate: suggestedTemplate,
                    currentQuestionIndex: 0,
                    answers: { userIntent: userMessage },
                });

                addMessage('assistant',
                    `Great! Based on what you've described, I recommend using the **${template.title}** template.\n\n` +
                    `${template.description}\n\n` +
                    `I'll ask you a few questions to create the perfect prompt. Let's begin!\n\n` +
                    `**Question 1:** ${template.questions[0]}`
                );
            } else if (conversationState.stage === 'template-selection' && conversationState.selectedTemplate) {
                // Gathering answers
                const template = promptTemplates[conversationState.selectedTemplate];
                const currentIndex = conversationState.currentQuestionIndex || 0;
                const questionKey = template.questions[currentIndex].split(' ')[0].toLowerCase();

                const updatedAnswers = {
                    ...conversationState.answers,
                    [questionKey]: userMessage,
                };

                if (currentIndex < template.questions.length - 1) {
                    // More questions to ask
                    setConversationState({
                        ...conversationState,
                        stage: 'template-selection',
                        currentQuestionIndex: currentIndex + 1,
                        answers: updatedAnswers,
                    });

                    addMessage('assistant',
                        `Perfect! 📝\n\n**Question ${currentIndex + 2}:** ${template.questions[currentIndex + 1]}`
                    );
                } else {
                    // All questions answered, generate prompt
                    setConversationState({
                        ...conversationState,
                        stage: 'generating',
                        answers: updatedAnswers,
                    });

                    addMessage('assistant',
                        'Excellent! I have all the information I need. ✨\n\n' +
                        'Generating your optimized prompt now...'
                    );

                    // Generate the final prompt
                    setTimeout(() => {
                        const finalPrompt = template.template(updatedAnswers);
                        setGeneratedPrompt(finalPrompt);
                        setConversationState({
                            ...conversationState,
                            stage: 'complete',
                        });

                        addMessage('assistant',
                            '🎉 **Your Prompt is Ready!**\n\n' +
                            'I\'ve created a comprehensive prompt based on your requirements. ' +
                            'You can see it in the card below. Feel free to copy it and use it with any AI assistant!\n\n' +
                            'Would you like to create another prompt? Just let me know what you need!'
                        );
                    }, 1500);
                }
            } else if (conversationState.stage === 'complete') {
                // Start a new conversation
                const suggestedTemplate = await analyzeUserIntent(userMessage);
                const template = promptTemplates[suggestedTemplate];

                setConversationState({
                    stage: 'template-selection',
                    selectedTemplate: suggestedTemplate,
                    currentQuestionIndex: 0,
                    answers: { userIntent: userMessage },
                });
                setGeneratedPrompt('');

                addMessage('assistant',
                    `Of course! Let's create a new prompt. 🚀\n\n` +
                    `For this request, I recommend the **${template.title}** template.\n\n` +
                    `**Question 1:** ${template.questions[0]}`
                );
            }

            setIsProcessing(false);
        }, 500);
    };

    const handleReset = () => {
        setMessages([
            {
                role: 'assistant',
                content: 'Welcome to the AI Prompt Generator! 🚀\n\nI\'ll help you create the perfect prompt for any task. Whether you need help with creative writing, technical problems, research, or anything else, I\'ll guide you through the process.\n\nTo get started, please tell me: **What do you want to create a prompt for?**',
                timestamp: new Date(),
            },
        ]);
        setConversationState({ stage: 'initial' });
        setGeneratedPrompt('');
        setInputValue('');
    };

    return (
        <Box className={classes.gradientBackground}>
            <Container size="lg" py="xl" style={{ position: 'relative', zIndex: 1 }}>
                <Stack spacing="xl">
                    {/* Header */}
                    <Box ta="center" py="xl">
                        <Group position="center" spacing="xs" mb="md">
                            <IconWand size={40} color="white" />
                            <Title
                                order={1}
                                size={48}
                                style={{
                                    color: 'white',
                                    textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                                    fontWeight: 800,
                                }}
                            >
                                AI Prompt Generator
                            </Title>
                        </Group>
                        <Text size="xl" style={{ color: 'rgba(255,255,255,0.9)' }}>
                            Create perfect prompts with AI-guided assistance
                        </Text>
                        <Group position="center" mt="md" spacing="xs">
                            <Badge size="lg" variant="light" leftSection={<IconSparkles size={14} />}>
                                Powered by AI
                            </Badge>
                            <Badge size="lg" variant="light" leftSection={<IconRocket size={14} />}>
                                5 Templates
                            </Badge>
                            <Badge size="lg" variant="light" leftSection={<IconBulb size={14} />}>
                                Smart Questions
                            </Badge>
                        </Group>
                    </Box>

                    {/* Chat Interface */}
                    <Card p="xl" radius="lg" className={classes.floatingCard}>
                        <Stack spacing="md">
                            {/* Messages */}
                            <Box
                                style={{
                                    maxHeight: '500px',
                                    overflowY: 'auto',
                                    padding: '20px',
                                    background: 'rgba(248, 249, 250, 0.5)',
                                    borderRadius: '12px',
                                }}
                            >
                                <Stack spacing="lg">
                                    {messages.map((message, index) => (
                                        <Group
                                            key={index}
                                            position={message.role === 'user' ? 'right' : 'left'}
                                            align="flex-start"
                                        >
                                            <Paper
                                                className={
                                                    message.role === 'user'
                                                        ? classes.messageBubbleUser
                                                        : classes.messageBubbleAssistant
                                                }
                                            >
                                                <Text
                                                    size="sm"
                                                    style={{
                                                        whiteSpace: 'pre-wrap',
                                                        lineHeight: 1.6,
                                                    }}
                                                >
                                                    {message.content}
                                                </Text>
                                            </Paper>
                                        </Group>
                                    ))}
                                    {isProcessing && (
                                        <Group position="left">
                                            <Paper p="md" radius="md" style={{ background: 'rgba(255,255,255,0.9)' }}>
                                                <Group spacing="xs">
                                                    <Loader size="sm" />
                                                    <Text size="sm" c="dimmed">
                                                        Thinking...
                                                    </Text>
                                                </Group>
                                            </Paper>
                                        </Group>
                                    )}
                                    <div ref={messagesEndRef} />
                                </Stack>
                            </Box>

                            {/* Input Area */}
                            <Group align="flex-end" spacing="sm">
                                <Textarea
                                    placeholder="Type your message here..."
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendMessage();
                                        }
                                    }}
                                    minRows={2}
                                    maxRows={4}
                                    style={{ flex: 1 }}
                                    disabled={isProcessing}
                                />
                                <Button
                                    onClick={handleSendMessage}
                                    loading={isProcessing}
                                    leftIcon={<IconSend size={18} />}
                                    size="md"
                                    style={{
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    }}
                                >
                                    Send
                                </Button>
                                <Tooltip label="Start over">
                                    <ActionIcon
                                        onClick={handleReset}
                                        size="lg"
                                        variant="light"
                                        color="gray"
                                    >
                                        <IconRefresh size={20} />
                                    </ActionIcon>
                                </Tooltip>
                            </Group>
                        </Stack>
                    </Card>

                    {/* Generated Prompt Display */}
                    {generatedPrompt && (
                        <Card p="xl" radius="lg" className={classes.floatingCard}>
                            <Stack spacing="md">
                                <Group position="apart">
                                    <Group spacing="xs">
                                        <IconSparkles size={24} style={{ color: '#667eea' }} />
                                        <Title order={3}>Your Generated Prompt</Title>
                                    </Group>
                                    <CopyButton value={generatedPrompt}>
                                        {({ copied, copy }) => (
                                            <Button
                                                leftIcon={copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
                                                onClick={copy}
                                                variant="light"
                                                color={copied ? 'teal' : 'blue'}
                                            >
                                                {copied ? 'Copied!' : 'Copy Prompt'}
                                            </Button>
                                        )}
                                    </CopyButton>
                                </Group>
                                <Divider />
                                <Paper p="md" style={{ background: '#f8f9fa', borderRadius: '8px' }}>
                                    <Code
                                        block
                                        style={{
                                            whiteSpace: 'pre-wrap',
                                            background: 'transparent',
                                            fontSize: '14px',
                                            lineHeight: 1.6,
                                        }}
                                    >
                                        {generatedPrompt}
                                    </Code>
                                </Paper>
                                <Text size="sm" c="dimmed" ta="center">
                                    💡 Tip: You can copy this prompt and use it with ChatGPT, Claude, or any other AI assistant!
                                </Text>
                            </Stack>
                        </Card>
                    )}
                </Stack>
            </Container>
        </Box>
    );
};
