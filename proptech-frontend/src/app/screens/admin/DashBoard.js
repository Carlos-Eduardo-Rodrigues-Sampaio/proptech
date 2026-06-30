import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import {
  chamadoService, usuarioService, ordemServicoService,
  formatDate, getStatusInfo,
} from '../../services/DataService';
import { StatsCard, StatusBadge, PrioridadeBadge, Spinner, Avatar } from '../../components/ui';
import { COLORS, RADIUS, SPACING, SHADOW } from '../../theme';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [data, setData] = useState({ chamados: [], usuarios: [], ordens: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [chamados, usuarios, ordens] = await Promise.all([
        chamadoService.listar(),
        usuarioService.listar(),
        ordemServicoService.listar(),
      ]);
      setData({ chamados, usuarios, ordens });
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <Spinner />;

  const abertos = data.chamados.filter(c => c.status === 'ABERTO').length;
  const andamento = data.chamados.filter(c => c.status === 'EM_ANDAMENTO').length;
  const concluidos = data.chamados.filter(c => c.status === 'CONCLUIDO').length;
  const moradores = data.usuarios.filter(u => u.role === 'MORADOR' && u.ativo).length;
  const recentes = data.chamados.slice(0, 5);

  const hora = new Date().getHours();
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.grayBg }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* Greeting */}
        <View style={styles.greetCard}>
          <View style={styles.greetCircle1} />
          <View style={styles.greetCircle2} />
          <View style={{ flex: 1 }}>
            <Text style={styles.greetSmall}>{saudacao},</Text>
            <Text style={styles.greetName}>{user?.nome?.split(' ')[0]} 👋</Text>
            <Text style={styles.greetInfo}>
              Você tem{' '}
              <Text style={{ color: '#fff', fontWeight: '800' }}>{abertos} chamado{abertos !== 1 ? 's' : ''}</Text>
              {' '}aguardando atenção hoje.
            </Text>
          </View>
          <Avatar nome={user?.nome} size={64} style={{ borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)' }} />
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <StatsCard label="Abertos" value={abertos} iconName="alert-circle-outline" color="#e65100" bg="#fff3e0" />
          <StatsCard label="Em Andamento" value={andamento} iconName="time-outline" color="#1565c0" bg="#e3f2fd" />
          <StatsCard label="Concluídos" value={concluidos} iconName="checkmark-circle-outline" color="#1b5e20" bg="#e8f5e9" />
          <StatsCard label="Moradores" value={moradores} iconName="people-outline" color={COLORS.purpleMain} bg={COLORS.purplePale} />
        </View>

        {/* Chamados recentes */}
        <View style={styles.recentCard}>
          <View style={styles.recentHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={styles.recentIconBox}>
                <Ionicons name="trending-up-outline" size={16} color={COLORS.purpleMain} />
              </View>
              <Text style={styles.recentTitle}>Chamados Recentes</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Chamados')}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Text style={styles.verTodos}>Ver todos</Text>
                <Ionicons name="arrow-forward" size={14} color={COLORS.purpleMain} />
              </View>
            </TouchableOpacity>
          </View>

          {recentes.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="alert-circle-outline" size={40} color={COLORS.textMuted} style={{ opacity: 0.3 }} />
              <Text style={{ color: COLORS.textMuted, marginTop: 12 }}>Nenhum chamado encontrado</Text>
            </View>
          ) : (
            recentes.map((c, i) => {
              const info = getStatusInfo(c.status);
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.recentRow, i < recentes.length - 1 && styles.recentBorder]}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('Chamados')}
                >
                  <View style={[styles.recentAvatar, { backgroundColor: info.bg }]}>
                    <Ionicons name="alert-circle-outline" size={18} color={info.color} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.recentItemTitle} numberOfLines={1}>{c.titulo}</Text>
                    <Text style={styles.recentDate}>{formatDate(c.criadoEm)}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <StatusBadge status={c.status} />
                    <PrioridadeBadge prioridade={c.prioridade} />
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Quick actions */}
        {[
          { label: 'Gerenciar Usuários', iconName: 'people-outline', tab: 'Usuários', color: COLORS.purpleMain, bg: COLORS.purplePale },
          { label: 'Ver Chamados', iconName: 'alert-circle-outline', tab: 'Chamados', color: '#1565c0', bg: '#e3f2fd' },
          { label: 'Ordens de Serviço', iconName: 'clipboard-outline', tab: 'Ordens', color: '#1b5e20', bg: '#e8f5e9' },
        ].map(a => (
          <TouchableOpacity
            key={a.label}
            style={styles.actionBtn}
            onPress={() => navigation.navigate(a.tab)}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIcon, { backgroundColor: a.bg }]}>
              <Ionicons name={a.iconName} size={20} color={a.color} />
            </View>
            <Text style={styles.actionLabel}>{a.label}</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.textMuted} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  greetCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.purpleDark,
    ...SHADOW.lg,
  },
  greetCircle1: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  greetCircle2: {
    position: 'absolute',
    bottom: -40,
    right: 80,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0,200,255,0.08)',
  },
  greetSmall: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 14,
    marginBottom: 4,
  },
  greetName: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  greetInfo: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
  },
  statsGrid: {
    gap: SPACING.md,
  },
  recentCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  recentIconBox: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.purplePale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  verTodos: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.purpleMain,
  },
  emptyBox: {
    alignItems: 'center',
    padding: 40,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  recentBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  recentAvatar: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  recentItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  recentDate: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  actionBtn: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...SHADOW.md,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
