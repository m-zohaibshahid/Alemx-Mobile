import client from 'lib/utils/client';
import { UserConfig } from './config';
import { User } from '@react-native-google-signin/google-signin';

export async function switchPrivateProfile() {
  const res = await client.patch(UserConfig.switcherPrivateProfile);

  return res.data as User;
}

export async function switcherShowMyStars() {
  const res = await client.patch(UserConfig.switcherShowMyStars);

  return res.data as User;
}

export async function switcherShowWhenIType() {
  const res = await client.patch(UserConfig.switcherShowWhenIType);

  return res.data as User;
}

export async function switcherBalance() {
  const res = await client.patch(UserConfig.switcherBalance);

  return res.data as User;
}

export async function switcherLastMounthProfit() {
  const res = await client.patch(UserConfig.switcherLastMounthProfit);

  return res.data as User;
}

export async function switcherTotalEarned() {
  const res = await client.patch(UserConfig.switcherTotalEarned);

  return res.data as User;
}

export async function switcherOnlineAndAllSeeWhen() {
  const res = await client.patch(UserConfig.switcherOnlineAndAllSeeWhen);

  return res.data as User;
}

export async function switcherOnlineAndNoOneSeeWhen() {
  const res = await client.patch(UserConfig.switcherOnlineAndNoOneSeeWhen);

  return res.data as User;
}

export async function switchernoShowOnlineAndNoOneSeeWhen() {
  const res = await client.patch(
    UserConfig.switchernoShowOnlineAndNoOneSeeWhen,
  );

  return res.data as User;
}
