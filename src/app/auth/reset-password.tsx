import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';

import { PasswordRequirements } from '@/components/auth/password-requirements';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { OtpInput } from '@/components/ui/otp-input';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { requestPasswordReset, resetPasswordWithCode } from '@/lib/auth';
import { alertError, alertSuccess } from '@/lib/errors';
import {
  getPasswordChecks,
  isPasswordValid,
} from '@/lib/password-validation';
import { formatCountdown, useCountdown } from '@/hooks/use-countdown';

const RESEND_SECONDS = 50;

export default function ResetPasswordScreen() {
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const { secondsLeft, reset } = useCountdown(RESEND_SECONDS);

  const passwordChecks = useMemo(
    () => getPasswordChecks(password, confirmPassword),
    [confirmPassword, password],
  );

  const canContinue = useMemo(
    () => code.length === 6 && isPasswordValid(passwordChecks),
    [code, passwordChecks],
  );
  const canResend = secondsLeft === 0 && !resending;
  const showRequirements = password.length > 0 || confirmPassword.length > 0;

  async function handleReset() {
    if (!canContinue || loading) return;

    setLoading(true);
    try {
      const result = await resetPasswordWithCode({
        email: String(email),
        code,
        password,
      });
      alertSuccess(result.message, 'Password updated');
      router.replace('/auth/sign-in');
    } catch (error) {
      alertError(error, 'Could not reset password');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!canResend) return;

    setResending(true);
    try {
      await requestPasswordReset(String(email));
      setCode('');
      reset(RESEND_SECONDS);
      alertSuccess('A new code has been sent to your email.', 'Code resent');
    } catch (error) {
      alertError(error, 'Could not resend code');
    } finally {
      setResending(false);
    }
  }

  return (
    <Screen
      onBack={() => router.back()}
      footer={
        <Button
          disabled={!canContinue}
          label="Update password"
          loading={loading}
          onPress={handleReset}
        />
      }>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView
          contentContainerClassName="flex-grow gap-6 pt-2 pb-6"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View className="gap-2">
            <ThemedText type="heading" className="text-left">
              Reset password
            </ThemedText>
            <ThemedText type="body" themeColor="textMuted" className="text-left">
              Enter the 6-digit code sent to {email}, then choose a new password.
            </ThemedText>
          </View>

          <OtpInput value={code} onChange={setCode} />

          <View className="items-start">
            {canResend ? (
              <Pressable accessibilityRole="button" onPress={handleResend}>
                <ThemedText type="body" themeColor="text">
                  Resend code
                </ThemedText>
              </Pressable>
            ) : (
              <ThemedText type="body" themeColor="textMuted">
                Resend in{' '}
                <ThemedText
                  type="body"
                  themeColor="text"
                  className="font-geist-semibold">
                  {formatCountdown(secondsLeft)}
                </ThemedText>
              </ThemedText>
            )}
          </View>

          <View className="gap-4">
            <TextField
              autoComplete="new-password"
              borderState={password ? 'filled' : 'default'}
              label="New password"
              secureTextEntry
              secureToggle
              textContentType="newPassword"
              value={password}
              onChangeText={setPassword}
            />
            <TextField
              autoComplete="new-password"
              borderState={confirmPassword ? 'success' : 'default'}
              label="Confirm password"
              secureTextEntry
              secureToggle
              textContentType="newPassword"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            {showRequirements ? (
              <PasswordRequirements checks={passwordChecks} />
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
