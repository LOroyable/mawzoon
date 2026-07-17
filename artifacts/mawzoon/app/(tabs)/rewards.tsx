import { Redirect } from 'expo-router';

// This screen was merged into the tasks tab (segmented control مهامي / المكافآت).
// Any deep-link or stale navigation that lands here is safely redirected.
export default function RewardsRedirect() {
  return <Redirect href="/(tabs)/tasks" />;
}
