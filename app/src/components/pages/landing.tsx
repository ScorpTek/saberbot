import styled from '@emotion/styled';
import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { IconWand, IconSparkles } from '@tabler/icons-react';
import { useCallback } from 'react';
import { FormattedMessage } from 'react-intl';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../store';
import { openOpenAIApiKeyPanel } from '../../store/settings-ui';
import { Page } from '../page';
import { useOption } from '../../core/options/use-option';
import { isProxySupported } from '../../core/chat/openai';

const Container = styled.div`
    flex-grow: 1;
    padding-bottom: 5vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    font-family: "Work Sans", sans-serif;
    line-height: 1.7;
    gap: 1rem;
`;

export default function LandingPage(props: any) {
    const [openAIApiKey] = useOption<string>('openai', 'apiKey');
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const onConnectButtonClick = useCallback(() => dispatch(openOpenAIApiKeyPanel()), [dispatch]);

    return <Page id={'landing'} showSubHeader={true}>
        <Container>
            <Stack spacing="xl" align="center">
                <p>
                    <FormattedMessage defaultMessage={'Hello, how can I help you today?'}
                        description="A friendly message that appears at the start of new chat sessions" />
                </p>
                {!openAIApiKey && !isProxySupported() && (
                    <Button size="xs" variant="light" compact onClick={onConnectButtonClick}>
                        <FormattedMessage defaultMessage={'Connect your OpenAI account to get started'} />
                    </Button>
                )}
                <Group spacing="md" mt="md">
                    <Button
                        size="lg"
                        variant="gradient"
                        gradient={{ from: 'indigo', to: 'purple' }}
                        leftIcon={<IconWand size={20} />}
                        rightIcon={<IconSparkles size={16} />}
                        onClick={() => navigate('/prompt-generator')}
                        style={{
                            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                            transition: 'all 0.3s ease',
                        }}
                    >
                        Try Prompt Generator
                    </Button>
                </Group>
                <Text size="sm" color="dimmed" ta="center">
                    Create perfect AI prompts with our intelligent wizard
                </Text>
            </Stack>
        </Container>
    </Page>;
}
