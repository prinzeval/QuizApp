import { Anchor, Box, Button, Card, Container, Group, Image, SimpleGrid, Stack, Table, Text, Title, UnstyledButton } from "@mantine/core";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.tsx";
import { SUPPORT_EMAIL } from "../components/LegalLayout.tsx";
import { PackPicker } from "../features/billing/PackPicker.tsx";
import { usePricing } from "../hooks/billing.ts";
import { usePageTitle } from "../hooks/usePageTitle.ts";

const COSTS = [
  ["AI tutor reply", "Less than 1"],
  ["Quiz", "About 1 to 2"],
  ["Flashcard deck or mind map", "About 1 to 2"],
  ["Reading photos and scanned pages", "A few credits, more for long files"],
];

const QUESTIONS = [
  ["Is this a subscription?", "No. You buy a pack once and use it until it runs out. We never charge you automatically."],
  ["Do credits expire?", "No. They stay on your account until you use them."],
  ["What’s free?", "Study rooms, chat, calls, taking quizzes and reviewing flashcards. Credits are only used when AI makes or reads something."],
  ["Who pays in a shared room?", "Whoever asks for it. If you make a quiz, it uses your credits, and everyone in the room can take it."],
  ["Can I pay from my country?", "We take cards from around the world. You’re charged in US dollars or, where available, your own currency."],
];

export function PricingPage() {
  usePageTitle("Pricing");
  const { status } = useAuth();
  const pricing = usePricing();
  const navigate = useNavigate();
  const signedIn = status === "authenticated";

  return (
    <Box mih="100dvh" bg="var(--app-canvas)">
      <Container size={960} py="md">
        <Group component="header" justify="space-between" wrap="nowrap">
          <UnstyledButton component={Link} to="/" aria-label="SmartQuiz home">
            <Group gap={10} wrap="nowrap">
              <Image src="/icons/icon-192.png" alt="" w={28} h={28} radius="sm" />
              <Text fw={700} size="lg">
                SmartQuiz
              </Text>
            </Group>
          </UnstyledButton>
          {signedIn ? (
            <Button component={Link} to="/billing" variant="default">
              Billing
            </Button>
          ) : (
            <Group gap="xs" wrap="nowrap">
              <Button component={Link} to="/login" variant="subtle" color="gray">
                Log in
              </Button>
              <Button component={Link} to="/signup">
                Sign up
              </Button>
            </Group>
          )}
        </Group>

        <Stack component="main" gap={48} py={{ base: 40, sm: 64 }}>
          <Box ta="center">
            <Title order={1} fz={{ base: 32, sm: 44 }}>
              Pay only for what you use
            </Title>
            <Text c="dimmed" size="lg" mt="sm">
              {pricing.data ? `Start with ${pricing.data.welcomeCredits} free credits. ` : ""}Buy more when you need them.
            </Text>
          </Box>

          <PackPicker action={signedIn ? "Buy" : "Get started"} onPick={() => navigate(signedIn ? "/billing" : "/signup")} />

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xl" style={{ alignItems: "start" }}>
            <Card component="section" aria-label="What credits cover" shadow="xs">
              <Title order={2}>What credits cover</Title>
              <Table mt="sm">
                <Table.Tbody>
                  {COSTS.map(([item, cost]) => (
                    <Table.Tr key={item}>
                      <Table.Td pl={0}>{item}</Table.Td>
                      <Table.Td pr={0} ta="right" c="dimmed">
                        {cost}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
              <Text size="xs" c="dimmed" mt="sm">
                Typical amounts in credits. Longer files and bigger quizzes use more.
              </Text>
            </Card>
            <Stack component="section" aria-label="Questions" gap="lg">
              {QUESTIONS.map(([question, answer]) => (
                <div key={question}>
                  <Title order={3}>{question}</Title>
                  <Text c="dimmed" mt={4}>
                    {answer}
                  </Text>
                </div>
              ))}
            </Stack>
          </SimpleGrid>
        </Stack>

        <Group component="footer" justify="center" gap="lg" pb="xl">
          <Anchor component={Link} to="/terms" size="sm" c="dimmed">
            Terms
          </Anchor>
          <Anchor component={Link} to="/privacy" size="sm" c="dimmed">
            Privacy
          </Anchor>
          <Anchor href={`mailto:${SUPPORT_EMAIL}`} size="sm" c="dimmed">
            {SUPPORT_EMAIL}
          </Anchor>
        </Group>
      </Container>
    </Box>
  );
}
