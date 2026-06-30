import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  chamadoService, usuarioService, STATUS_CHAMADO, TIPOS_CHAMADO, PRIORIDADES,
  formatDate, getStatusInfo, getTipoLabel,
} from '../../services/DataService';
import {
  Button, AppSelect, AppModal, ConfirmDialog, AppTextarea,
  StatusBadge, PrioridadeBadge, Spinner, EmptyState, Toast,
} from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

function ChamadoCard({ chamado, usuario, onView, onDelete }) {
  const info = getStatusInfo(chamado.status);
  return (
    <TouchableOpacity style={styles.card} onPress={() => onView(chamado)} activeOpacity={0.8}>
      <View style={[styles.cardAccent, { backgroundColor: info.color }]} />
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle} numberOfLines={1}>{chamado.titulo}</Text>
            {usuario && (
              <Text style={styles.cardUser}>{usuario.nome}</Text>
            )}
          </View>
          <StatusBadge status={chamado.status} />
        </View>
        <Text style={styles.cardDesc} numberOfLines={2}>{chamado.descricao}</Text>
        <View style={styles.cardFooter}>
          <PrioridadeBadge prioridade={chamado.prioridade} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="time-outline" size={11} color={COLORS.textMuted} />
            <Text style={styles.cardDate}>{formatDate(chamado.criadoEm)}</Text>
          </View>
          {chamado.status === 'ABERTO' && (
            <TouchableOpacity onPress={() => onDelete(chamado)}>
              <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

function ChamadoDetail({ chamado, usuarios, onUpdateStatus, onClose, saving }) {
  const [novoStatus, setNovoStatus] = useState('');
  const [obs, setObs] = useState('');
  const usuario = usuarios.find(u => u.id === chamado.moradorId);

  return (
    <View style={{ padding: SPACING.xxl, gap: SPACING.lg }}>
      <View>
        <Text style={styles.detailTitle}>{chamado.titulo}</Text>
        {usuario && (
          <Text style={styles.detailUser}>
            <Ionicons name="person-outline" size={13} /> {usuario.nome}
          </Text>
        )}
        <Text style={styles.detailDesc}>{chamado.descricao}</Text>
      </View>

      <View style={styles.detailGrid}>
        {[
          { label: 'Status', node: <StatusBadge status={chamado.status} /> },
          { label: 'Prioridade', node: <PrioridadeBadge prioridade={chamado.prioridade} /> },
          { label: 'Tipo', node: <Text style={styles.detailValue}>{getTipoLabel(chamado.tipo)}</Text> },
          { label: 'Aberto em', node: <Text style={styles.detailValue}>{formatDate(chamado.criadoEm)}</Text> },
        ].map(({ label, node }) => (
          <View key={label} style={styles.detailItem}>
            <Text style={styles.detailLabel}>{label}</Text>
            {node}
          </View>
        ))}
      </View>

      {chamado.status !== 'CONCLUIDO' && chamado.status !== 'CANCELADO' && (
        <View style={{ gap: SPACING.md }}>
          <Text style={styles.sectionLabel}>Atualizar Status</Text>
          <AppSelect
            label="Novo status"
            options={STATUS_CHAMADO.filter(s => s.value !== chamado.status)}
            value={novoStatus}
            onChange={setNovoStatus}
          />
          <AppTextarea
            label="Observação (opcional)"
            value={obs}
            onChangeText={setObs}
            rows={3}
            placeholder="Informe detalhes sobre a mudança..."
          />
          <Button
            variant="primary"
            onPress={() => novoStatus && onUpdateStatus(chamado.id, novoStatus, obs)}
            loading={saving}
            disabled={!novoStatus}
            fullWidth
          >
            Atualizar Status
          </Button>
        </View>
      )}

      {/* Histórico */}
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SPACING.md }}>
          <Ionicons name="refresh-outline" size={14} color={COLORS.purpleMain} />
          <Text style={styles.histTitle}>Histórico de Status</Text>
        </View>
        {[...chamado.historico].reverse().map((h, i) => {
          const info = getStatusInfo(h.status);
          return (
            <View key={i} style={[styles.histItem, { borderLeftColor: info.color, backgroundColor: info.bg + '55' }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <StatusBadge status={h.status} />
                <Text style={{ fontSize: 11, color: COLORS.textMuted }}>{formatDate(h.data)}</Text>
              </View>
              {h.obs ? <Text style={styles.histObs}>{h.obs}</Text> : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

export default function AdminChamados() {
  const [chamados, setChamados] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewChamado, setViewChamado] = useState(null);
  const [deleteChamado, setDeleteChamado] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message: msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const load = useCallback(async () => {
    const [c, u] = await Promise.all([chamadoService.listar(), usuarioService.listar()]);
    setChamados(c);
    setUsuarios(u);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = chamados.filter(c => !filterStatus || c.status === filterStatus);

  const handleUpdateStatus = async (id, status, obs) => {
    setSaving(true);
    try {
      await chamadoService.atualizarStatus(id, status, obs);
      await load();
      setViewChamado(prev => prev ? { ...prev, status } : null);
      toast('Status atualizado!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await chamadoService.deletar(deleteChamado.id);
      await load();
      setDeleteChamado(null);
      toast('Chamado removido.');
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
            <Text style={styles.pageTitle}>Chamados</Text>
            <Text style={styles.pageCount}>{filtered.length} chamado{filtered.length !== 1 ? 's' : ''}</Text>
          </View>
        </View>

        {/* Filtros */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
          {[{ value: '', label: `Todos (${chamados.length})` }, ...STATUS_CHAMADO.map(s => ({
            value: s.value,
            label: `${s.label} (${chamados.filter(c => c.status === s.value).length})`,
            color: s.color,
          }))].map(tab => {
            const active = filterStatus === tab.value;
            return (
              <TouchableOpacity
                key={tab.value}
                onPress={() => setFilterStatus(tab.value === filterStatus && tab.value !== '' ? '' : tab.value)}
                style={[styles.filterTab, active && { backgroundColor: tab.color || COLORS.purpleMain }]}
              >
                <Text style={[styles.filterTabText, active && { color: '#fff' }]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <EmptyState iconName="clipboard-outline" title="Nenhum chamado encontrado" />
        ) : (
          filtered.map(c => (
            <ChamadoCard
              key={c.id}
              chamado={c}
              usuario={usuarios.find(u => u.id === c.moradorId)}
              onView={setViewChamado}
              onDelete={setDeleteChamado}
            />
          ))
        )}
      </ScrollView>

      <AppModal open={!!viewChamado} onClose={() => setViewChamado(null)} title={viewChamado ? `Chamado #${viewChamado.id}` : ''}>
        {viewChamado && (
          <ChamadoDetail
            chamado={viewChamado}
            usuarios={usuarios}
            onUpdateStatus={handleUpdateStatus}
            onClose={() => setViewChamado(null)}
            saving={saving}
          />
        )}
      </AppModal>

      <ConfirmDialog
        open={!!deleteChamado}
        onClose={() => setDeleteChamado(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Remover Chamado"
        message={`Deseja remover o chamado "${deleteChamado?.titulo}"?`}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pageTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  pageCount: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    marginRight: 8,
    ...SHADOW.sm,
  },
  filterTabText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  cardAccent: { height: 4 },
  cardBody: { padding: SPACING.lg, gap: SPACING.sm },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  cardUser: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  cardDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  cardDate: { fontSize: 12, color: COLORS.textMuted },
  detailTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  detailUser: { fontSize: 13, color: COLORS.textMuted, marginBottom: 8 },
  detailDesc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22 },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  detailItem: { backgroundColor: COLORS.grayBg, borderRadius: RADIUS.md, padding: SPACING.md, width: '47%' },
  detailLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase', marginBottom: 4 },
  detailValue: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  histTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  histItem: { borderRadius: RADIUS.md, borderLeftWidth: 3, padding: SPACING.md, marginBottom: 8 },
  histObs: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
});
