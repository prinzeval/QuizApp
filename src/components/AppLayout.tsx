import { useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ActionIcon,
  AppShell,
  Badge,
  Burger,
  Container,
  Group,
  Image,
  Menu,
  NavLink,
  ScrollArea,
  Skeleton,
  Stack,
  Text,
  Tooltip,
  UnstyledButton,
  useMantineColorScheme,
  type MantineColorScheme,
} from "@mantine/core";
import { useDisclosure, useWindowEvent } from "@mantine/hooks";
import {
  IconCheck,
  IconCoins,
  IconDeviceDesktop,
  IconHome,
  IconKey,
  IconLogout,
  IconMoon,
  IconPlus,
  IconReceipt,
  IconSelector,
  IconSun,
  IconUserCircle,
} from "@tabler/icons-react";
import { useAuth } from "../auth/AuthContext.tsx";
import { useIsMobile } from "../hooks/useIsMobile.ts";
import { useBilling } from "../hooks/billing.ts";
import { useRooms } from "../hooks/rooms.ts";
import { RoomAvatar } from "./RoomAvatar.tsx";
import { UserAvatar } from "./UserAvatar.tsx";
import { CallProvider } from "../features/call/CallProvider.tsx";
import { CallSpacer } from "../features/call/CallSpacer.tsx";
import { ConfirmEmailOffer } from "../features/billing/ConfirmEmail.tsx";
import { formatCredits } from "../features/billing/currency.ts";
import { OutOfCreditsModal } from "../features/billing/OutOfCreditsModal.tsx";
import { unreadOf } from "../lib/chatApi.ts";
import { formatUnread } from "../features/chat/chatUtils.ts";
import { useChatShowing } from "../features/chat/chatStore.ts";
import type { Room } from "../lib/api.ts";

/**
 * Shell for every logged-in page: sidebar (a drawer below `sm`) + page content.
 * The study call lives here, above the routes, so it survives moving between pages.
 */
export function AppLayout() {
  const [opened, { toggle, close }] = useDisclosure(false);
  const location = useLocation();

  // Close the drawer whenever the page changes.
  useEffect(close, [location.pathname, location.search, close]);
  useWindowEvent("keydown", event => event.key === "Escape" && close());

  return (
    <CallProvider>
      <AppShell
        header={{ height: { base: 56, sm: 0 } }}
        navbar={{ width: 264, breakpoint: "sm", collapsed: { mobile: !opened } }}
        padding={0}
        bg="var(--app-canvas)"
      >
        <AppShell.Header hiddenFrom="sm" px="md" bg="var(--app-canvas)">
          <Group h="100%" justify="space-between" wrap="nowrap">
            <Group gap="xs" wrap="nowrap">
              <Burger opened={opened} onClick={toggle} size="sm" w={40} h={40} aria-label={opened ? "Close menu" : "Open menu"} />
              <Logo />
            </Group>
            <MobileAvatarLink />
          </Group>
        </AppShell.Header>

        <OutOfCreditsModal />
        <AppShell.Navbar aria-label="Main navigation" bg="var(--app-sidebar)">
          <Sidebar />
        </AppShell.Navbar>

        <AppShell.Main bg="var(--app-canvas)">
          <Container size="lg" px={{ base: "md", sm: "xl" }} py={{ base: "lg", sm: 40 }}>
            <ConfirmEmailOffer />
            <Outlet />
            <CallSpacer />
          </Container>
        </AppShell.Main>
      </AppShell>
    </CallProvider>
  );
}

function Logo() {
  return (
    <UnstyledButton component={Link} to="/" aria-label="SmartQuiz home" display="flex" h={40} style={{ alignItems: "center" }}>
      <Group gap={10} wrap="nowrap">
        <Image src="/icons/icon-192.png" alt="" w={28} h={28} radius="sm" />
        <Text fw={700} size="lg" style={{ letterSpacing: "-0.01em" }}>
          SmartQuiz
        </Text>
      </Group>
    </UnstyledButton>
  );
}

function MobileAvatarLink() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <UnstyledButton component={Link} to="/settings" aria-label="Profile and settings">
      <UserAvatar name={user.name} url={user.avatarUrl} size={40} />
    </UnstyledButton>
  );
}

function Sidebar() {
  const billing = useBilling();
  const rooms = useRooms();
  const { pathname } = useLocation();
  const mobile = useIsMobile();

  return (
    <>
      <AppShell.Section p="md" pb="xs" visibleFrom="sm">
        <Logo />
      </AppShell.Section>

      <AppShell.Section px="sm" pt={{ base: "sm", sm: 0 }}>
        <NavLink component={Link} to="/" label="All rooms" leftSection={<IconHome size={18} stroke={1.8} />} active={pathname === "/"} />
        <NavLink
          component={Link}
          to="/billing"
          label="Billing"
          leftSection={<IconCoins size={18} stroke={1.8} />}
          rightSection={
            billing.data && (
              <Text size="xs" c="dimmed">
                {formatCredits(billing.data.balance)} credits
              </Text>
            )
          }
          active={pathname === "/billing"}
        />
        {billing.data?.admin && (
          <NavLink component={Link} to="/sales" label="Sales" leftSection={<IconReceipt size={18} stroke={1.8} />} active={pathname === "/sales"} />
        )}
        <NavLink
          component={Link}
          to="/settings"
          label="Profile & settings"
          leftSection={<IconUserCircle size={18} stroke={1.8} />}
          active={pathname.startsWith("/settings")}
        />
      </AppShell.Section>

      <AppShell.Section grow component={ScrollArea} px="sm" mt="md">
        <Group justify="space-between" px="sm" mb={4}>
          <Text size="xs" fw={600} c="dimmed" tt="uppercase" style={{ letterSpacing: "0.04em" }}>
            Your rooms
          </Text>
          <Tooltip label="New room" withArrow position="right">
            <ActionIcon component={Link} to="/?new=1" variant="subtle" color="gray" size={mobile ? 40 : "md"} aria-label="New room">
              <IconPlus size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>
        {rooms.isPending && (
          <Stack gap={8} px="sm" py={6} aria-label="Loading rooms">
            <Skeleton h={24} />
            <Skeleton h={24} />
          </Stack>
        )}
        {rooms.data?.length === 0 && (
          <Text size="sm" c="dimmed" px="sm" py={6}>
            No rooms yet
          </Text>
        )}
        {rooms.data?.map(room => (
          <RoomLink key={room.id} room={room} active={pathname === `/rooms/${room.id}`} />
        ))}
      </AppShell.Section>

      <AppShell.Section p="sm" style={{ borderTop: "1px solid var(--app-shell-border-color)" }}>
        <UserMenu />
      </AppShell.Section>
    </>
  );
}

/** A room in the sidebar, with its unread chat count (hidden while you're reading that chat). */
function RoomLink({ room, active }: { room: Room; active: boolean }) {
  const reading = useChatShowing(room.id);
  const unread = reading ? 0 : unreadOf(room);
  return (
    <NavLink
      component={Link}
      to={`/rooms/${room.id}`}
      data-testid="nav-room"
      title={room.name}
      label={room.name}
      aria-label={unread > 0 ? `${room.name}, ${unread} unread` : undefined}
      leftSection={<RoomAvatar room={room} size={24} />}
      rightSection={
        unread > 0 ? (
          <Badge size="xs" variant="filled" color="red" circle={unread < 10} data-testid="nav-room-unread" aria-hidden="true">
            {formatUnread(unread)}
          </Badge>
        ) : null
      }
      active={active}
      styles={{ label: ONE_LINE, body: { minWidth: 0 } }}
    />
  );
}

/** Keep a NavLink label/description on one line with an ellipsis. */
const ONE_LINE = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const;

const SCHEMES: { value: MantineColorScheme; label: string; icon: typeof IconSun }[] = [
  { value: "light", label: "Light", icon: IconSun },
  { value: "dark", label: "Dark", icon: IconMoon },
  { value: "auto", label: "System", icon: IconDeviceDesktop },
];

function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { colorScheme, setColorScheme } = useMantineColorScheme();

  if (!user) return null;

  return (
    <Menu position="top-start" width="target" shadow="md" withinPortal>
      <Menu.Target>
        <NavLink
          component="button"
          data-testid="user-button"
          title={`${user.name}\n${user.email}`}
          label={user.name}
          description={user.email}
          leftSection={<UserAvatar name={user.name} url={user.avatarUrl} size={36} />}
          rightSection={<IconSelector size={16} aria-hidden="true" />}
          styles={{ label: { ...ONE_LINE, fontWeight: 600 }, description: ONE_LINE, body: { flex: 1, minWidth: 0, overflow: "hidden" } }}
        />
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconUserCircle size={16} />} onClick={() => navigate("/settings")}>
          Profile & settings
        </Menu.Item>
        <Menu.Item leftSection={<IconCoins size={16} />} onClick={() => navigate("/billing")}>Billing</Menu.Item>
        <Menu.Item leftSection={<IconKey size={16} />} onClick={() => navigate("/settings/security")}>
          Change password
        </Menu.Item>
        <Menu.Divider />
        <Menu.Label>Theme</Menu.Label>
        {SCHEMES.map(({ value, label, icon: Icon }) => (
          <Menu.Item
            key={value}
            leftSection={<Icon size={16} />}
            rightSection={colorScheme === value ? <IconCheck size={14} aria-label="(selected)" /> : null}
            onClick={() => setColorScheme(value)}
            closeMenuOnClick={false}
          >
            {label}
          </Menu.Item>
        ))}
        <Menu.Divider />
        <Menu.Item color="red" leftSection={<IconLogout size={16} />} onClick={logout}>
          Log out
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
