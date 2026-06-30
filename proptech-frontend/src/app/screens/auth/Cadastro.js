import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/DataService';
import { AppInput } from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

const FIELDS = [
  { key: 'nome', label: 'Nome completo', iconName: 'person-outline', placeholder: 'Seu nome', keyboardType: 'default' },
  { key: 'email', label: 'E-mail', iconName: 'mail-outline', placeholder: 'seu@email.com', keyboardType: 'email-address' },
  { key: 'cpf', label: 'CPF', iconName: null, placeholder: '000.000.000-00', keyboardType: 'numeric' },
  { key: 'telefone', label: 'Telefone', iconName: 'call-outline', placeholder: '(00) 90000-0000', keyboardType: 'phone-pad' },
  { key: 'endereco', label: 'Endereço / Apartamento', iconName: 'location-outline', placeholder: 'Rua X, Apto Y', keyboardType: 'default' },
  { key: 'dataNascimento', label: 'Data de Nascimento', iconName: 'calendar-outline', placeholder: 'DD/MM/AAAA', keyboardType: 'numeric' },
  { key: 'senha', label: 'Senha', iconName: 'lock-closed-outline', placeholder: 'Mínimo 6 caracteres', secureTextEntry: true },
  { key: 'confirmarSenha', label: 'Confirmar Senha', iconName: 'lock-closed-outline', placeholder: 'Repita a senha', secureTextEntry: true },
];

export default function Cadastro() {
  const navigation = useNavigation();
  const { login } = useAuth();
  const [form, setForm] = useState({
    nome: '', email: '', cpf: '', telefone: '',
    endereco: '', dataNascimento: '', senha: '', confirmarSenha: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Informe o nome';
    if (!form.email) e.email = 'Informe o e-mail';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'E-mail inválido';
    if (!form.cpf) e.cpf = 'Informe o CPF';
    if (!form.telefone) e.telefone = 'Informe o telefone';
    if (!form.endereco) e.endereco = 'Informe o endereço/apartamento';
    if (!form.dataNascimento) e.dataNascimento = 'Informe a data de nascimento';
    if (!form.senha) e.senha = 'Informe a senha';
    else if (form.senha.length < 6) e.senha = 'Mínimo 6 caracteres';
    if (form.senha !== form.confirmarSenha) e.confirmarSenha = 'Senhas não conferem';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      const { confirmarSenha, ...dados } = form;
      const user = await authService.register(dados);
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
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <View>
              <Text style={styles.logo}>
                Prop<Text style={{ color: COLORS.cyanAccent }}>Tech</Text>
              </Text>
              <Text style={styles.subtitle}>Criar nova conta</Text>
            </View>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.title}>Criar Conta</Text>
            <Text style={styles.description}>Preencha os dados para se cadastrar</Text>

            {apiError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{apiError}</Text>
              </View>
            ) : null}

            {FIELDS.map((field, i) => (
              <View key={field.key} style={i > 0 ? { marginTop: 12 } : {}}>
                <AppInput
                  label={field.label}
                  iconName={field.iconName}
                  value={form[field.key]}
                  onChangeText={v => set(field.key, v)}
                  keyboardType={field.keyboardType || 'default'}
                  secureTextEntry={field.secureTextEntry}
                  autoCapitalize={field.key === 'email' ? 'none' : 'words'}
                  placeholder={field.placeholder}
                  error={errors[field.key]}
                />
              </View>
            ))}

            <TouchableOpacity
              style={[styles.btnPrimary, { backgroundColor: COLORS.purpleMain }, loading && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              <Text style={styles.btnPrimaryText}>
                {loading ? 'Criando conta...' : 'Criar Conta'}
              </Text>
            </TouchableOpacity>

            <View style={styles.linkRow}>
              <Text style={styles.linkText}>Já tem conta? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.link}>Entrar</Text>
              </TouchableOpacity>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: SPACING.xxxl + 8,
    paddingBottom: SPACING.xxl,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderRadius: RADIUS.xxl,
    padding: SPACING.xxl,
    marginBottom: SPACING.xxl,
    ...SHADOW.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: SPACING.xl,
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
    marginTop: SPACING.xl,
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
});
