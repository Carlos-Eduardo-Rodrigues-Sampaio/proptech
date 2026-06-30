import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usuarioService } from '../../services/DataService';
import {
  Button, AppInput, AppSelect, AppModal, ConfirmDialog,
  Avatar, Spinner, EmptyState, Toast, InfoRow,
} from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

const ROLE_OPTIONS = [
  { value: 'MORADOR', label: 'Morador' },
  { value: 'ADMIN', label: 'Síndico / Admin' },
];

function RoleBadge({ role }) {
  const isAdmin = role === 'ADMIN';
  return (
    <View style={[styles.roleBadge, { backgroundColor: isAdmin ? COLORS.purplePale : '#e3f2fd' }]}>
      <Text style={[styles.roleBadgeText, { color: isAdmin ? COLORS.purpleMain : '#1565c0' }]}>
        {isAdmin ? 'Síndico' : 'Morador'}
      </Text>
    </View>
  );
}

function UserForm({ initial, onSave, onClose, loading }) {
  const isEdit = !!initial?.id;
  const [form, setForm] = useState({
    nome: initial?.nome || '',
    email: initial?.email || '',
    cpf: initial?.cpf || '',
    telefone: initial?.telefone || '',
    endereco: initial?.endereco || '',
    dataNascimento: initial?.dataNascimento || '',
    role: initial?.role || 'MORADOR',
    senha: '',
  });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Obrigatório';
    if (!form.email) e.email = 'Obrigatório';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'E-mail inválido';
    if (!form.cpf) e.cpf = 'Obrigatório';
    if (!form.telefone) e.telefone = 'Obrigatório';
    if (!form.endereco) e.endereco = 'Obrigatório';
    if (!isEdit && !form.senha) e.senha = 'Obrigatório';
    if (form.senha && form.senha.length < 6) e.senha = 'Mínimo 6 caracteres';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const dados = { ...form };
    if (!dados.senha) delete dados.senha;
    onSave(dados);
  };

  return (
    <View style={{ padding: SPACING.xxl, gap: SPACING.md }}>
      <AppInput label="Nome completo" iconName="person-outline" value={form.nome} onChangeText={v => set('nome', v)} error={errors.nome} />
      <AppInput label="E-mail" iconName="mail-outline" value={form.email} onChangeText={v => set('email', v)} keyboardType="email-address" autoCapitalize="none" error={errors.email} />
      <AppInput label="CPF" value={form.cpf} onChangeText={v => set('cpf', v)} keyboardType="numeric" error={errors.cpf} />
      <AppInput label="Telefone" iconName="call-outline" value={form.telefone} onChangeText={v => set('telefone', v)} keyboardType="phone-pad" error={errors.telefone} />
      <AppInput label="Endereço / Apartamento" iconName="location-outline" value={form.endereco} onChangeText={v => set('endereco', v)} error={errors.endereco} />
      <AppInput label="Data de Nascimento" iconName="calendar-outline" value={form.dataNascimento} onChangeText={v => set('dataNascimento', v)} placeholder="DD/MM/AAAA" error={errors.dataNascimento} />
      <AppSelect label="Perfil" options={ROLE_OPTIONS} value={form.role} onChange={v => set('role', v)} />
      <AppInput
        label={isEdit ? 'Nova Senha (deixe em branco para manter)' : 'Senha'}
        iconName="lock-closed-outline"
        value={form.senha}
        onChangeText={v => set('senha', v)}
        secureTextEntry
        error={errors.senha}
      />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: SPACING.sm }}>
        <Button variant="ghost" onPress={onClose} style={{ flex: 1 }}>Cancelar</Button>
        <Button variant="primary" onPress={handleSubmit} loading={loading} style={{ flex: 1 }}>
          {isEdit ? 'Salvar' : 'Criar Usuário'}
        </Button>
      </View>
    </View>
  );
}

function UserCard({ user, onView, onEdit, onDelete }) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onView(user)} activeOpacity={0.8}>
      <View style={styles.cardRow}>
        <Avatar nome={user.nome} size={44} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.cardName} numberOfLines={1}>{user.nome}</Text>
          <Text style={styles.cardEmail} numberOfLines={1}>{user.email}</Text>
          {user.telefone ? (
            <Text style={styles.cardPhone}>{user.telefone}</Text>
          ) : null}
        </View>
        <RoleBadge role={user.role} />
      </View>
      <View style={styles.cardActions}>
        <Button size="sm" variant="secondary" iconName="eye-outline" onPress={() => onView(user)}>Ver</Button>
        <Button size="sm" variant="ghost" iconName="create-outline" onPress={() => onEdit(user)}>Editar</Button>
        <Button size="sm" variant="danger" iconName="trash-outline" onPress={() => onDelete(user)} />
      </View>
    </TouchableOpacity>
  );
}

function UserDetailModal({ user, onClose, onEdit, onDelete }) {
  if (!user) return null;
  return (
    <AppModal open={!!user} onClose={onClose} title="Detalhes do Usuário">
      <View style={{ padding: SPACING.xxl, gap: SPACING.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Avatar nome={user.nome} size={60} />
          <View style={{ flex: 1 }}>
            <Text style={styles.detailName}>{user.nome}</Text>
            <Text style={styles.detailEmail}>{user.email}</Text>
            <View style={{ marginTop: 6 }}>
              <RoleBadge role={user.role} />
            </View>
          </View>
        </View>
        <View style={styles.infoBox}>
          <InfoRow iconName="call-outline" label="Telefone" value={user.telefone} />
          <InfoRow iconName="location-outline" label="Endereço" value={user.endereco} />
          <InfoRow iconName="calendar-outline" label="Nascimento" value={user.dataNascimento} />
          <InfoRow iconName="id-card-outline" label="CPF" value={user.cpf} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="danger" size="sm" iconName="trash-outline" onPress={() => onDelete(user)} style={{ flex: 1 }}>Excluir</Button>
          <Button variant="primary" size="sm" iconName="create-outline" onPress={() => onEdit(user)} style={{ flex: 1 }}>Editar</Button>
        </View>
      </View>
    </AppModal>
  );
}

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [modal, setModal] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const load = useCallback(async () => {
    const list = await usuarioService.listar();
    setUsuarios(list);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = usuarios.filter(u => {
    const matchSearch = !search ||
      u.nome.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = !filterRole || u.role === filterRole;
    return matchSearch && matchRole && u.ativo;
  });

  const handleCreate = async (dados) => {
    setSaving(true);
    try {
      await usuarioService.criar(dados);
      await load();
      setModal(null);
      toast('Usuário criado com sucesso!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (dados) => {
    setSaving(true);
    try {
      await usuarioService.atualizar(editTarget.id, dados);
      await load();
      setModal(null);
      setEditTarget(null);
      toast('Usuário atualizado!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await usuarioService.deletar(deleteTarget.id);
      await load();
      setDeleteTarget(null);
      setViewTarget(null);
      toast('Usuário removido.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.grayBg }} edges={['top']}>
      <Toast toasts={toasts} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.pageTitle}>Usuários</Text>
            <Text style={styles.pageCount}>{filtered.length} usuário{filtered.length !== 1 ? 's' : ''}</Text>
          </View>
          <Button iconName="add" onPress={() => { setEditTarget(null); setModal('criar'); }}>Novo</Button>
        </View>

        {/* Busca */}
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={16} color={COLORS.textMuted} style={styles.searchIcon} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar por nome ou e-mail..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
        </View>

        {/* Filtro role */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[{ value: '', label: 'Todos' }, { value: 'MORADOR', label: 'Moradores' }, { value: 'ADMIN', label: 'Síndicos' }].map(opt => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => setFilterRole(opt.value)}
              style={[styles.roleTab, filterRole === opt.value && { backgroundColor: COLORS.purpleMain }]}
            >
              <Text style={[styles.roleTabText, filterRole === opt.value && { color: '#fff' }]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <EmptyState iconName="people-outline" title="Nenhum usuário encontrado" description="Tente ajustar os filtros ou crie um novo usuário." />
        ) : (
          filtered.map(u => (
            <UserCard
              key={u.id}
              user={u}
              onView={setViewTarget}
              onEdit={u => { setEditTarget(u); setModal('editar'); }}
              onDelete={setDeleteTarget}
            />
          ))
        )}
      </ScrollView>

      <AppModal open={modal !== null} onClose={() => { setModal(null); setEditTarget(null); }} title={modal === 'editar' ? 'Editar Usuário' : 'Novo Usuário'}>
        <UserForm
          initial={editTarget}
          onSave={modal === 'editar' ? handleEdit : handleCreate}
          onClose={() => { setModal(null); setEditTarget(null); }}
          loading={saving}
        />
      </AppModal>

      <UserDetailModal
        user={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={u => { setViewTarget(null); setEditTarget(u); setModal('editar'); }}
        onDelete={u => setDeleteTarget(u)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Remover Usuário"
        message={`Deseja remover o usuário "${deleteTarget?.nome}"?`}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: SPACING.lg, gap: SPACING.lg, paddingBottom: SPACING.xxxl },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  pageCount: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.grayBorder,
    paddingHorizontal: 14,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary, paddingVertical: 12 },
  roleTab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    ...SHADOW.sm,
  },
  roleTabText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.md, ...SHADOW.md },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  cardEmail: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  cardPhone: { fontSize: 12, color: COLORS.textMuted },
  cardActions: { flexDirection: 'row', gap: 6 },
  roleBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADIUS.full, alignSelf: 'flex-start' },
  roleBadgeText: { fontSize: 12, fontWeight: '700' },
  detailName: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  detailEmail: { fontSize: 14, color: COLORS.textMuted, marginTop: 2 },
  infoBox: { backgroundColor: COLORS.grayBg, borderRadius: RADIUS.lg, padding: SPACING.lg },
});
