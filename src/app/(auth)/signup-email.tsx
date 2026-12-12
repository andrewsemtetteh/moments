import { useSignUp } from '@clerk/expo';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthCheckbox } from '@/components/auth/AuthCheckbox';
import { AuthLegalLinks } from '@/components/auth/AuthLegalLinks';
import { AuthTextField } from '@/components/auth/AuthTextField';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { OnboardingStepScreen } from '@/components/onboarding/OnboardingStepScreen';
import { Icon } from '@/components/ui/Icon';
import { useTheme } from '@/hooks/useTheme';
import { formatAuthError, normalizeAuthEmail } from '@/lib/auth-errors';
import { emailProblem, emailSuggestion } from '@/lib/email-validation';
import { sanitizeEmailInput, sanitizePasswordInput } from '@/lib/sanitize-input';
import { designPass } from '@/lib/onboarding-v2';

/**
 * Email sign-up, one thing per screen: the email (1 of 3), then a password and the terms
 * (2 of 3), then the code we email them (check-email, 3 of 3).
 */
export default function SignupEmailScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { signUp, errors: signUpErrors, fetchStatus } = useSignUp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [step, setStep] = useState<'email' | 'password'>('email');
  // Problems only show once they've tried (or left a filled-in email field),
  // then update live as they fix them.
  const [tried, setTried] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);

  const loading = fetchStatus === 'fetching';
  // Set the instant it's tapped: `loading` only turns on once the request is under way,
  // so a quick double tap used to create the account twice.
  const submitting = useRef(false);
  const emailError = emailProblem(email);
  const suggestion = emailSuggestion(email);
  const passOk = password.length >= 8;
  // Create account only lights up once the form is complete.
  const ready = !!email.trim() && !emailError && passOk && agreedToTerms;
  const showEmailError = !!emailError && (tried || (emailTouched && email.trim().length > 0));

  const handleCreateAccount = async () => {
    if (__DEV__ && designPass.on) {
      router.push({ pathname: '/(auth)/check-email', params: { email: email || 'you@example.com', type: 'signup' } });
      return;
    }
    if (loading || submitting.current) return;
    setTried(true);
    if (emailError || !passOk || !agreedToTerms) return;
    submitting.current = true;
    try {
      await createAccount();
    } finally {
      submitting.current = false;
    }
  };

  const createAccount = async () => {
    const cleanEmail = normalizeAuthEmail(sanitizeEmailInput(email));
    const cleanPassword = sanitizePasswordInput(password);

    const { error } = await signUp.password({
      emailAddress: cleanEmail,
      password: cleanPassword,
    });
    if (error) {
      Alert.alert('Sign up failed', formatAuthError(error));
      return;
    }

    if (signUp.status === 'complete') {
      // Session first, then on (navigating inside finalize ran before the session existed).
      const { error: finalizeError } = await signUp.finalize();
      if (finalizeError) {
        Alert.alert('Sign up failed', formatAuthError(finalizeError));
        return;
      }
      router.replace('/(onboarding)/about-you');
      return;
    }

    if (signUp.unverifiedFields.includes('email_address')) {
      const { error: codeError } = await signUp.verifications.sendEmailCode();
      if (codeError) {
        Alert.alert('Sign up failed', formatAuthError(codeError));
        return;
      }
      router.push({
        pathname: '/(auth)/check-email',
        params: { email: cleanEmail, type: 'signup' },
      });
      return;
    }

    Alert.alert('Could not finish sign up', 'Please try again.');
  };

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(auth)/get-started'));

  // Step 1: on to the password once the email looks right.
  const emailNext = () => {
    if (__DEV__ && designPass.on) return setStep('password');
    setEmailTouched(true);
    if (!email.trim() || emailError) return;
    setStep('password');
  };

  if (step === 'email') {
    return (
      <OnboardingStepScreen
        key="email"
        progress={1 / 3}
        title="What’s your"
        titleAccent="email?"
        subtitle="We’ll send a code to check it’s you."
        primaryLabel="Continue"
        onPrimary={emailNext}
        primaryDisabled={(!email.trim() || !!emailError) && !(__DEV__ && designPass.on)}
        onBack={goBack}>
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>EMAIL</Text>
        <AuthTextField
          variant="bold"
          label=""
          autoFocus
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          onChangeText={(text) => setEmail(sanitizeEmailInput(text))}
          onBlur={() => setEmailTouched(true)}
          returnKeyType="next"
          onSubmitEditing={emailNext}
        />
        {showEmailError ? (
          <Text style={[styles.fieldError, { color: colors.error }]}>{emailError}</Text>
        ) : suggestion ? (
          <Pressable onPress={() => setEmail(suggestion)} hitSlop={6} accessibilityRole="button">
            <Text style={[styles.fieldError, { color: colors.textSecondary }]}>
              Did you mean <Text style={[styles.suggestion, { color: colors.text }]}>{suggestion}</Text>?
            </Text>
          </Pressable>
        ) : null}
      </OnboardingStepScreen>
    );
  }

  return (
    <OnboardingStepScreen
      key="password"
      progress={2 / 3}
      title="Choose a"
      titleAccent="password."
      subtitle={`For ${email.trim() || 'your account'}. Use at least 8 characters.`}
      primaryLabel={loading ? 'Creating…' : 'Create account'}
      onPrimary={() => void handleCreateAccount()}
      primaryDisabled={!ready && !(__DEV__ && designPass.on)}
      busy={loading}
      onBack={() => setStep('email')}>
      {/* The email's own problem from the server (taken, say), shown here where they tapped Create. */}
      {signUpErrors.fields.emailAddress ? (
        <Pressable onPress={() => setStep('email')} hitSlop={6} accessibilityRole="button">
          <Text style={[styles.fieldError, styles.flat, { color: colors.error }]}>
            {signUpErrors.fields.emailAddress.message} <Text style={styles.suggestion}>Change email</Text>
          </Text>
        </Pressable>
      ) : null}
      <PasswordInput
        variant="bold"
        label="Password"
        autoFocus
        autoComplete="new-password"
        value={password}
        onChangeText={(text) => setPassword(sanitizePasswordInput(text))}
      />
      {/* While it's too short: a quiet hint as they type (red only after a try). */}
      {password.length > 0 && !passOk ? (
        <View style={styles.rule}>
          <Icon name="close" size={14} color={tried ? colors.error : colors.textSecondary} />
          <Text style={[styles.ruleText, { color: tried ? colors.error : colors.textSecondary }]}>
            Use at least 8 characters
          </Text>
        </View>
      ) : null}

      <View style={styles.agreementRow}>
        <AuthCheckbox checked={agreedToTerms} onToggle={() => setAgreedToTerms((v) => !v)} hitSlop={8} />
        <AuthLegalLinks prefix="I agree to the" centered={false} style={styles.agreementText} />
      </View>
      {tried && !agreedToTerms ? (
        <Text style={[styles.fieldError, styles.center, { color: colors.error }]}>
          Tick the box to agree before creating your account.
        </Text>
      ) : null}
    </OnboardingStepScreen>
  );
}

const styles = StyleSheet.create({
  fieldError: { fontSize: 13, marginTop: -6 },
  suggestion: { fontWeight: '800' },
  center: { textAlign: 'center' },
  flat: { marginTop: 0 },
  fieldLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3, marginBottom: -10, marginLeft: 4 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -4 },
  ruleText: { fontSize: 13, fontWeight: '700' },
  agreementRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  agreementText: { flexShrink: 1, textAlign: 'left' },
});
