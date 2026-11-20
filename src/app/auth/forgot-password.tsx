import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { requestPasswordReset } from '@/lib/auth';
import { alertError, alertSuccess } from '@/lib/errors';

export default function ForgotPasswordScreen() {
  const { email: emailParam } = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(String(emailParam ?? ''));
  const [loading, setLoading] = useState(false);

  const canContinue = useMemo(() => email.trim().includes('@'), [email]);

  async function handleContinue() {
    if (!canContinue || loading) return;

    setLoading(true);
    try {
      const result = await requestPasswordReset(email);
      alertSuccess(result.message, 'Check your email');
      router.push({
        pathname: '/auth/reset-password',
        params: { email: email.trim().toLowerCase() },
      });
    } catch (error) {
      alertError(error, 'Could not send reset code');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen
      onBack={() => router.back()}
      footer={
        <Button
          disabled={!canContinue}
          label="Send reset code"
          loading={loading}
          onPress={handleContinue}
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
              Forgot password
            </ThemedText>
            <ThemedText type="body" themeColor="textMuted" className="text-left">
              Enter the email on your JMJ account. We will send a 6-digit code to
              reset your password.
            </ThemedText>
          </View>

          <TextField
            autoCapitalize="none"
            autoComplete="email"
            borderState={email ? 'filled' : 'default'}
            keyboardType="email-address"
            label="Email"
            placeholder="example@email.com"
            textContentType="emailAddress"
            value={email}
            onChangeText={setEmail}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
