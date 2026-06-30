import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { usuarioService } from '../../services/DataService';
import { Button, AppInput, Avatar, Toast, InfoRow } from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

export default function Perfil() {
  const { user, updateUser, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);

  const [form, setForm] = useState({
    nome: user?.nome || '',
    telefone: user?.telefone || '',
    endereco: user?.endereco || '',
    dataNascimento: user?.dataNascimento || '',
  });
  const [pwd, setPwd] = useState({ nova: '', confirmar: '' });
  const [errors, setErrors] = useState({});

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message: msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setPw = (k, v) => setPwd(f => ({ ...f, [k]: v }));

  const handleSaveProfile = async () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Obrigatório';
    if (!form.telefone.trim()) e.telefone = 'Obrigatório';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      const updated = await usuarioService.atualizar(user.id, form);
      updateUser(updated);
      setEditing(false);
      toast('Perfil atualizado com sucesso!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePwd = async () => {
    const e = {};
    if (!pwd.nova) e.nova = 'Obrigatório';
    else if (pwd.nova.length < 6) e.nova = 'Mínimo 6 caracteres';
    if (pwd.nova !== pwd.confirmar) e.confirmar = 'Senhas não conferem';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      await usuarioService.atualizar(user.id, { senha: pwd.nova });
      setChangingPwd(false);
      setPwd({ nova: '', confirmar: '' });
      toast('Senha alterada com sucesso!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.grayBg }} edges={['top']}>
      <Toast toasts={toasts} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Meu Perfil</Text>
        <Text style={styles.pageSubtitle}>Gerencie suas informações pessoais</Text>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={[styles.banner, { backgroundColor: COLORS.purpleDark }]} />
          <View style={styles.profileContent}>
            <View style={styles.profileTop}>
              <Avatar nome={user?.nome} size={70} style={{ borderWidth: 4, borderColor: COLORS.white, marginTop: -35 }} />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {editing ? (
                  <>
                    <Button size="sm" variant="ghost" iconName="close" onPress={() => { setEditing(false); setErrors({}); }}>Cancelar</Button>
                    <Button size="sm" variant="primary" iconName="save-outline" loading={saving} onPress={handleSaveProfile}>Salvar</Button>
                  </>
                ) : (
                  <Button size="sm" variant="secondary" iconName="create-outline" onPress={() => setEditing(true)}>Editar</Button>
                )}
              </View>
            </View>

            <Text style={styles.userName}>{user?.nome}</Text>
            <View style={[styles.roleBadge, { backgroundColor: isAdmin ? COLORS.purplePale : '#e3f2fd' }]}>
              <Text style={[styles.roleText, { color: isAdmin ? COLORS.purpleMain : '#1565c0' }]}>
                {isAdmin ? '👑 Síndico' : '🏠 Morador'}
              </Text>
            </View>

            <View style={{ height: SPACING.xl }} />

            {editing ? (
              <View style={{ gap: SPACING.md }}>
                <AppInput label="Nome completo" iconName="person-outline" value={form.nome} onChangeText={v => set('nome', v)} error={errors.nome} />
                <AppInput label="Telefone" iconName="call-outline" value={form.telefone} onChangeText={v => set('telefone', v)} keyboardType="phone-pad" error={errors.telefone} />
                <AppInput label="Endereço / Apartamento" iconName="location-outline" value={form.endereco} onChangeText={v => set('endereco', v)} />
                <AppInput label="Data de Nascimento" iconName="calendar-outline" value={form.dataNascimento} onChangeText={v => set('dataNascimento', v)} placeholder="DD/MM/AAAA" keyboardType="numeric" />
              </View>
            ) : (
              <View>
                <InfoRow iconName="person-outline" label="Nome" value={user?.nome} />
                <InfoRow iconName="mail-outline" label="E-mail" value={user?.email} />
                <InfoRow iconName="call-outline" label="Telefone" value={user?.telefone || '-'} />
                <InfoRow iconName="location-outline" label="Endereço" value={user?.endereco || '-'} />
                <InfoRow iconName="calendar-outline" label="Nascimento" value={user?.dataNascimento || '-'} />
              </View>
            )}
          </View>
        </View>

        {/* Change Password */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Ionicons name="lock-closed-outline" size={16} color="#1b5e20" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>Senha</Text>
              <Text style={styles.sectionSubtitle}>Altere sua senha de acesso</Text>
            </View>
            <Button
              size="sm"
              variant={changingPwd ? 'ghost' : 'secondary'}
              iconName={changingPwd ? 'close' : 'create-outline'}
              onPress={() => { setChangingPwd(s => !s); setErrors({}); setPwd({ nova: '', confirmar: '' }); }}
            >
              {changingPwd ? 'Cancelar' : 'Alterar'}
            </Button>
          </View>

          {changingPwd && (
            <View style={styles.pwdForm}>
              <AppInput label="Nova senha" iconName="lock-closed-outline" value={pwd.nova} onChangeText={v => setPw('nova', v)} secureTextEntry placeholder="••••••••" error={errors.nova} />
              <View style={{ height: 12 }} />
              <AppInput label="Confirmar nova senha" iconName="lock-closed-outline" value={pwd.confirmar} onChangeText={v => setPw('confirmar', v)} secureTextEntry placeholder="••••••••" error={errors.confirmar} />
              <View style={{ height: 16 }} />
              <Button variant="primary" iconName="save-outline" onPress={handleChangePwd} loading={saving} fullWidth>
                Salvar Nova Senha
              </Button>
            </View>
          )}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={styles.logoutText}>Sair da conta</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: SPACING.lg, gap: SPACING.lg, paddingBottom: SPACING.xxxl },
  pageTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  pageSubtitle: { fontSize: 13, color: COLORS.textMuted },
  profileCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.md },
  banner: { height: 80 },
  profileContent: { padding: SPACING.xxl, paddingTop: 0 },
  profileTop: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: SPACING.lg },
  userName: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  roleBadge: { paddingHorizontal: 12, paddingVertical: 3, borderRadius: RADIUS.full, alignSelf: 'flex-start', marginTop: 6 },
  roleText: { fontSize: 12, fontWeight: '700' },
  section: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.md },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: SPACING.lg,
  },
  sectionIcon: { width: 34, height: 34, borderRadius: RADIUS.md, backgroundColor: '#e8f5e9', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  sectionSubtitle: { fontSize: 12, color: COLORS.textMuted },
  pwdForm: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.lg },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.danger + '33',
    ...SHADOW.sm,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: COLORS.danger },
});
