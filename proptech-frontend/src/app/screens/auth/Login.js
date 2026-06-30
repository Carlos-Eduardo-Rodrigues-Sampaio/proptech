import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/DataService';
import { AppInput } from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

export default function Login() {
  const navigation = useNavigation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', senha: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Informe o e-mail';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'E-mail inválido';
    if (!form.senha) e.senha = 'Informe a senha';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      const user = await authService.login(form.email, form.senha);
      login(user);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setLoading(true);
    setApiError('');
    try {
      const creds = role === 'ADMIN'
        ? { email: 'admin@proptech.com', senha: '123456' }
        : { email: 'ana@email.com', senha: '123456' };
      const user = await authService.login(creds.email, creds.senha);
      login(user);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.purpleDark }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>
              Prop<Text style={{ color: COLORS.cyanAccent }}>Tech</Text>
            </Text>
            <Text style={styles.subtitle}>Gestor de Manutenção de Condomínios</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.title}>Bem-vindo! 👋</Text>
            <Text style={styles.description}>Entre com sua conta para continuar</Text>

            {apiError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{apiError}</Text>
              </View>
            ) : null}

            <AppInput
              label="E-mail"
              iconName="mail-outline"
              value={form.email}
              onChangeText={v => set('email', v)}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="seu@email.com"
              error={errors.email}
            />

            <View style={{ height: 12 }} />

            <AppInput
              label="Senha"
              iconName="lock-closed-outline"
              value={form.senha}
              onChangeText={v => set('senha', v)}
              secureTextEntry
              placeholder="••••••••"
              error={errors.senha}
            />

            <TouchableOpacity
              style={[styles.btnPrimary, { backgroundColor: COLORS.purpleMain }, loading && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              <Text style={styles.btnPrimaryText}>
                {loading ? 'Entrando...' : 'Entrar'}
              </Text>
            </TouchableOpacity>

            <View style={styles.linkRow}>
              <Text style={styles.linkText}>Não tem conta? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
                <Text style={styles.link}>Crie uma Conta!</Text>
              </TouchableOpacity>
            </View>

            {/* Demo */}
            <View style={styles.demoBox}>
              <Text style={styles.demoTitle}>🚀 ACESSO RÁPIDO (DEMO)</Text>
              <View style={styles.demoRow}>
                <TouchableOpacity
                  style={[styles.demoBtn, { backgroundColor: COLORS.purpleMain }]}
                  onPress={() => handleDemoLogin('ADMIN')}
                  disabled={loading}
                >
                  <Text style={[styles.demoBtnText, { paddingVertical: 8 }]}>Síndico</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.demoBtn, styles.demoBtnOutline]}
                  onPress={() => handleDemoLogin('MORADOR')}
                  disabled={loading}
                >
                  <Text style={[styles.demoBtnText, { color: COLORS.purpleMain }]}>Morador</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxxl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    paddingTop: SPACING.xxxl + 8,
    paddingBottom: SPACING.xxl,
  },
  logo: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderRadius: RADIUS.xxl,
    padding: SPACING.xxl,
    ...SHADOW.lg,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: SPACING.xxl,
  },
  errorBanner: {
    backgroundColor: '#fff0f0',
    borderWidth: 1,
    borderColor: '#ffcdd2',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  errorBannerText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  btnPrimary: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginTop: SPACING.lg,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.md,
  },
  btnPrimaryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  linkText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  link: {
    fontSize: 13,
    color: COLORS.purpleMain,
    fontWeight: '700',
  },
  demoBox: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.purplePale,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  demoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.purpleMain,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  demoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  demoBtn: {
    flex: 1,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoBtnOutline: {
    borderWidth: 2,
    borderColor: COLORS.purpleMain,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  demoBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
});
