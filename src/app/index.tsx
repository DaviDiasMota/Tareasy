import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

type Aba = 'home' | 'calendar' | 'stats' | 'settings';
type Filtro = 'todas' | 'hoje' | 'em breve' | 'importantes';
type Prioridade = 'alta' | 'média' | 'baixa';
type PrazoTarefa = 'hoje' | 'em breve';
type TemaApp = 'dark' | 'light';

interface Tarefa {
  id: string;
  titulo: string;
  categoria: string;
  horario: string;
  prioridade: Prioridade;
  prazo: PrazoTarefa;
  mesLabel: string;
  diaLabel: string;
  importante: boolean;
  concluida: boolean;
}

const FILTROS: Filtro[] = ['todas', 'hoje', 'em breve', 'importantes'];
const MESES_ORDEM = ['Novembro', 'Dezembro', 'Janeiro'];

const TAREFAS_INICIAIS: Tarefa[] = [
  {
    id: '1',
    titulo: 'Fazer tal coisa',
    categoria: 'trabalho',
    horario: '14:00',
    prioridade: 'alta',
    prazo: 'hoje',
    mesLabel: 'Novembro',
    diaLabel: 'Dia 10',
    importante: true,
    concluida: false,
  },
  {
    id: '2',
    titulo: 'Rever relatório',
    categoria: 'trabalho',
    horario: '14:00',
    prioridade: 'alta',
    prazo: 'hoje',
    mesLabel: 'Dezembro',
    diaLabel: 'Dia 10',
    importante: false,
    concluida: false,
  },
  {
    id: '3',
    titulo: 'Preparar apresentação',
    categoria: 'trabalho',
    horario: '14:00',
    prioridade: 'alta',
    prazo: 'em breve',
    mesLabel: 'Janeiro',
    diaLabel: 'Dia 10',
    importante: true,
    concluida: false,
  },
];

const COR_PRIORIDADE: Record<Prioridade, string> = {
  alta: '#ef4444',
  média: '#f59e0b',
  baixa: '#22c55e',
};

export default function HomeScreen() {
  const [abaAtiva, setAbaAtiva] = useState<Aba>('home');
  const [tema, setTema] = useState<TemaApp>('dark');
  const isDark = tema === 'dark';

  const [filtroAtivo, setFiltroAtivo] = useState<Filtro>('todas');
  const [tarefas, setTarefas] = useState<Tarefa[]>(TAREFAS_INICIAIS);
  const [menuAbertoId, setMenuAbertoId] = useState<string | null>(null);

  // Modal de nova tarefa
  const [modalVisivel, setModalVisivel] = useState(false);
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novaCategoria, setNovaCategoria] = useState('trabalho');
  const [novoHorario, setNovoHorario] = useState('14:00');
  const [novoMes, setNovoMes] = useState('Dezembro');
  const [novoDia, setNovoDia] = useState('Dia 10');
  const [novaPrioridade, setNovaPrioridade] = useState<Prioridade>('alta');
  const [novoPrazo, setNovoPrazo] = useState<PrazoTarefa>('hoje');
  const [novaImportante, setNovaImportante] = useState(false);

  const tarefasFiltradas = tarefas.filter((tarefa) => {
    if (filtroAtivo === 'todas') return true;
    if (filtroAtivo === 'hoje') return tarefa.prazo === 'hoje';
    if (filtroAtivo === 'em breve') return tarefa.prazo === 'em breve';
    if (filtroAtivo === 'importantes') return tarefa.importante || tarefa.prioridade === 'alta';
    return true;
  });

  const baseResumo = abaAtiva === 'home' ? tarefasFiltradas : tarefas;
  const concluidasQtd = baseResumo.filter((t) => t.concluida).length;
  const totalQtd = baseResumo.length;
  const percentual = totalQtd > 0 ? Math.round((concluidasQtd / totalQtd) * 100) : 0;

  const alternarConclusao = (id: string) => {
    setTarefas((prev) =>
      prev.map((item) => (item.id === id ? { ...item, concluida: !item.concluida } : item))
    );
  };

  const excluirTarefa = (id: string) => {
    setTarefas((prev) => prev.filter((item) => item.id !== id));
    setMenuAbertoId(null);
  };

  const abrirModal = (prazoSugerido?: PrazoTarefa) => {
    setNovoPrazo(prazoSugerido ?? (filtroAtivo === 'em breve' ? 'em breve' : 'hoje'));
    setNovaImportante(filtroAtivo === 'importantes');
    setModalVisivel(true);
  };

  const adicionarTarefa = () => {
    const tituloLimpo = novoTitulo.trim();
    if (!tituloLimpo) return;

    const nova: Tarefa = {
      id: String(Date.now()),
      titulo: tituloLimpo,
      categoria: novaCategoria.trim() || 'trabalho',
      horario: novoHorario.trim() || '14:00',
      prioridade: novaPrioridade,
      prazo: novoPrazo,
      mesLabel: novoMes.trim() || 'Dezembro',
      diaLabel: novoDia.trim() || 'Dia 10',
      importante: novaImportante || novaPrioridade === 'alta',
      concluida: false,
    };

    setTarefas((prev) => [nova, ...prev]);
    setNovoTitulo('');
    setNovaImportante(false);
    setModalVisivel(false);
  };

  const renderCardTarefa = (tarefa: Tarefa, mostrarDia = false) => {
    const menuAberto = menuAbertoId === tarefa.id;
    return (
      <View
        key={tarefa.id}
        style={[styles.cardTarefa, !isDark && styles.cardLight]}
      >
        <View style={styles.topoCard}>
          <Pressable
            style={[styles.circuloTarefa, tarefa.concluida && styles.circuloConcluido]}
            onPress={() => alternarConclusao(tarefa.id)}
          >
            {tarefa.concluida && <Ionicons name="checkmark" size={14} color="#fff" />}
          </Pressable>

          <View style={styles.detalhesTarefa}>
            <Text
              style={[
                styles.nomeTarefa,
                !isDark && styles.textoClaro,
                tarefa.concluida && styles.nomeTarefaConcluida,
              ]}
            >
              {tarefa.titulo}
            </Text>

            <View style={[styles.badgeCategoria, !isDark && styles.badgeLight]}>
              <Text style={[styles.categoriaTarefa, !isDark && styles.textoClaro]}>
                {tarefa.categoria}
              </Text>
            </View>

            <View style={styles.rodapeCard}>
              <View style={styles.metaLinha}>
                <View style={styles.metaItem}>
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={isDark ? '#cbd5e1' : '#475569'}
                  />
                  <Text style={[styles.horario, !isDark && styles.textoSecundario]}>
                    {tarefa.horario}
                  </Text>
                </View>

                <View style={styles.metaItem}>
                  <View
                    style={[
                      styles.pontoPrioridade,
                      { backgroundColor: COR_PRIORIDADE[tarefa.prioridade] },
                    ]}
                  />
                  <Text
                    style={[
                      styles.prioridade,
                      { color: COR_PRIORIDADE[tarefa.prioridade] },
                    ]}
                  >
                    {tarefa.prioridade}
                  </Text>
                </View>
              </View>

              {mostrarDia && <Text style={styles.diaTexto}>{tarefa.diaLabel}</Text>}
            </View>
          </View>

          <View style={styles.areaMenu}>
            <Pressable
              style={styles.botaoMenu}
              onPress={() =>
                setMenuAbertoId((atual) => (atual === tarefa.id ? null : tarefa.id))
              }
            >
              <Ionicons
                name="ellipsis-vertical"
                size={18}
                color={isDark ? '#e2e8f0' : '#334155'}
              />
            </Pressable>

            {menuAberto && (
              <Pressable
                style={styles.botaoExcluir}
                onPress={() => excluirTarefa(tarefa.id)}
              >
                <Ionicons name="trash-outline" size={15} color="#fca5a5" />
                <Text style={styles.textoExcluir}>Excluir</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderHome = () => (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.saudacao}>
          <Text style={[styles.ola, !isDark && styles.textoClaro]}>Olá, Jason 👌</Text>
        </View>

        <View style={styles.resumoRow}>
          <View style={styles.concluidas}>
            <Text style={[styles.qtdTarefas, !isDark && styles.textoClaro]}>
              {concluidasQtd} de {totalQtd}
            </Text>
            <Text style={styles.fraseTarefas}>Tarefas concluídas</Text>
          </View>

          <View style={[styles.grafico, !isDark && styles.graficoLight]}>
            <Text style={[styles.textoGrafico, !isDark && styles.textoClaro]}>
              {percentual}%
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.main}>
        <View style={styles.titutoFiltro}>
          <Text style={styles.labelSecao}>filtros</Text>
        </View>

        <View style={styles.linhaFiltros}>
          {FILTROS.map((filtro) => {
            const ativo = filtroAtivo === filtro;
            return (
              <Pressable
                key={filtro}
                style={[
                  styles.botaoFiltro,
                  !isDark && styles.botaoFiltroLight,
                  ativo && styles.botaoFiltroAtivo,
                ]}
                onPress={() => {
                  setFiltroAtivo(filtro);
                  setMenuAbertoId(null);
                }}
              >
                <Text style={[styles.textoFiltro, ativo && styles.textoFiltroAtivo]}>
                  {filtro}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.listaTarefas}>
          {tarefasFiltradas.length === 0 ? (
            <View style={[styles.cardVazio, !isDark && styles.cardLight]}>
              <Text style={styles.textoVazio}>Nenhuma tarefa em &quot;{filtroAtivo}&quot;.</Text>
            </View>
          ) : (
            tarefasFiltradas.map((tarefa) => renderCardTarefa(tarefa, false))
          )}
        </View>
      </View>
    </ScrollView>
  );

  const renderCalendar = () => {
    const mesesExtra = Array.from(new Set(tarefas.map((t) => t.mesLabel))).filter(
      (m) => !MESES_ORDEM.includes(m)
    );
    const mesesParaExibir = [...MESES_ORDEM, ...mesesExtra];

    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.tituloSecaoCentro, !isDark && styles.textoClaro]}>
          Mapa de tarefas
        </Text>

        {mesesParaExibir.map((mes) => {
          const doMes = tarefas.filter((t) => t.mesLabel === mes);
          return (
            <View key={mes} style={styles.blocoMes}>
              <Text style={[styles.nomeMes, !isDark && styles.textoClaro]}>{mes}</Text>
              {doMes.length === 0 ? (
                <View style={[styles.cardVazio, !isDark && styles.cardLight]}>
                  <Text style={styles.textoVazio}>Sem tarefas em {mes}</Text>
                </View>
              ) : (
                <View style={styles.listaTarefas}>
                  {doMes.map((tarefa) => renderCardTarefa(tarefa, true))}
                </View>
              )}
            </View>
          );
        })}

        <Pressable style={styles.botaoAdicionarTarefa} onPress={() => abrirModal('em breve')}>
          <Text style={styles.textoBotaoAdicionar}>adicionar tarefa</Text>
        </Pressable>
      </ScrollView>
    );
  };

  const renderStats = () => (
    <View style={styles.statsContainer}>
      <Text style={[styles.tituloSecaoCentro, !isDark && styles.textoClaro]}>
        Estatísticas
      </Text>

      <View style={styles.resumoStats}>
        <Text style={[styles.qtdTarefas, !isDark && styles.textoClaro]}>
          {concluidasQtd} de {totalQtd}
        </Text>
        <Text style={styles.fraseTarefas}>Tarefas concluídas</Text>
      </View>

      <View style={[styles.anelGrande, !isDark && styles.anelLight]}>
        <Text style={[styles.percentualGrande, !isDark && styles.textoClaro]}>
          {percentual}%
        </Text>
      </View>

      <View style={styles.mensagensStats}>
        <Text style={[styles.mensagemPrincipal, !isDark && styles.textoClaro]}>
          Você está muito produtivo este mês.
        </Text>
        <Text style={[styles.mensagemSecundaria, !isDark && styles.textoClaro]}>
          Não perca o <Text style={styles.destaqueRitmo}>ritmo!</Text>
        </Text>
      </View>
    </View>
  );

  const renderSettings = () => (
    <View style={styles.settingsContainer}>
      <Text style={[styles.tituloSecaoCentro, !isDark && styles.textoClaro]}>Ajustes</Text>

      <View style={styles.secaoTema}>
        <Text style={[styles.labelTema, !isDark && styles.textoClaro]}>Tema</Text>
        <View style={styles.iconesTema}>
          <Pressable
            style={[styles.botaoTema, !isDark && styles.botaoTemaAtivoClaro]}
            onPress={() => setTema('light')}
          >
            <Ionicons
              name="sunny-outline"
              size={38}
              color={!isDark ? '#f59e0b' : '#cbd5e1'}
            />
          </Pressable>

          <Pressable
            style={[styles.botaoTema, isDark && styles.botaoTemaAtivoEscuro]}
            onPress={() => setTema('dark')}
          >
            <Ionicons
              name="moon-outline"
              size={36}
              color={isDark ? '#c084fc' : '#64748b'}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, !isDark && styles.containerLight]}
      edges={['top']}
    >
      <View style={styles.conteudoPrincipal}>
        {abaAtiva === 'home' && renderHome()}
        {abaAtiva === 'calendar' && renderCalendar()}
        {abaAtiva === 'stats' && renderStats()}
        {abaAtiva === 'settings' && renderSettings()}
      </View>

      {abaAtiva === 'home' && (
        <View style={styles.caixaBotaoAdicionar} pointerEvents="box-none">
          <Pressable style={styles.botaoAdicionar} onPress={() => abrirModal()}>
            <Text style={styles.mais}>+</Text>
          </Pressable>
        </View>
      )}

      {/* Barra inferior */}
      <View style={[styles.barraInferior, !isDark && styles.barraInferiorLight]}>
        <Pressable style={styles.itemBarra} onPress={() => setAbaAtiva('home')}>
          <Ionicons
            name="home-outline"
            size={24}
            color={abaAtiva === 'home' ? '#c084fc' : '#64748b'}
          />
        </Pressable>

        <Pressable style={styles.itemBarra} onPress={() => setAbaAtiva('calendar')}>
          <Ionicons
            name="calendar-outline"
            size={24}
            color={abaAtiva === 'calendar' ? '#c084fc' : '#64748b'}
          />
        </Pressable>

        <Pressable style={styles.itemBarra} onPress={() => setAbaAtiva('stats')}>
          <Ionicons
            name="stats-chart"
            size={24}
            color={abaAtiva === 'stats' ? '#c084fc' : '#64748b'}
          />
        </Pressable>

        <Pressable style={styles.itemBarra} onPress={() => setAbaAtiva('settings')}>
          <Ionicons
            name="settings-outline"
            size={24}
            color={abaAtiva === 'settings' ? '#c084fc' : '#64748b'}
          />
        </Pressable>
      </View>

      {/* Modal para adicionar tarefa */}
      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisivel(false)}
      >
        <View style={styles.fundoModal}>
          <View style={styles.caixaModal}>
            <Text style={styles.tituloModal}>Nova tarefa</Text>

            <TextInput
              style={styles.input}
              placeholder="Título da tarefa"
              placeholderTextColor="#94a3b8"
              value={novoTitulo}
              onChangeText={setNovoTitulo}
            />

            <TextInput
              style={styles.input}
              placeholder="Categoria (ex: trabalho)"
              placeholderTextColor="#94a3b8"
              value={novaCategoria}
              onChangeText={setNovaCategoria}
            />

            <TextInput
              style={styles.input}
              placeholder="Horário (ex: 14:00)"
              placeholderTextColor="#94a3b8"
              value={novoHorario}
              onChangeText={setNovoHorario}
            />

            <View style={styles.linhaPrioridadesModal}>
              <TextInput
                style={[styles.input, styles.inputMetade]}
                placeholder="Mês"
                placeholderTextColor="#94a3b8"
                value={novoMes}
                onChangeText={setNovoMes}
              />
              <TextInput
                style={[styles.input, styles.inputMetade]}
                placeholder="Dia"
                placeholderTextColor="#94a3b8"
                value={novoDia}
                onChangeText={setNovoDia}
              />
            </View>

            <View style={styles.linhaPrioridadesModal}>
              {(['hoje', 'em breve'] as const).map((pz) => {
                const selecionado = novoPrazo === pz;
                return (
                  <Pressable
                    key={pz}
                    style={[
                      styles.chipPrioridade,
                      selecionado && {
                        borderColor: '#6366f1',
                        backgroundColor: '#252642',
                      },
                    ]}
                    onPress={() => setNovoPrazo(pz)}
                  >
                    <Text style={styles.textoChipPrioridade}>{pz}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.linhaPrioridadesModal}>
              {(['baixa', 'média', 'alta'] as const).map((p) => {
                const selecionada = novaPrioridade === p;
                return (
                  <Pressable
                    key={p}
                    style={[
                      styles.chipPrioridade,
                      selecionada && {
                        borderColor: COR_PRIORIDADE[p],
                        backgroundColor: '#252642',
                      },
                    ]}
                    onPress={() => setNovaPrioridade(p)}
                  >
                    <Text style={styles.textoChipPrioridade}>{p}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              style={[
                styles.chipImportante,
                novaImportante && styles.chipImportanteAtivo,
              ]}
              onPress={() => setNovaImportante((prev) => !prev)}
            >
              <Ionicons
                name={novaImportante ? 'star' : 'star-outline'}
                size={16}
                color={novaImportante ? '#fbbf24' : '#cbd5e1'}
              />
              <Text style={styles.textoChipPrioridade}>Marcar como importante</Text>
            </Pressable>

            <View style={styles.acoesModal}>
              <Pressable
                style={styles.botaoCancelar}
                onPress={() => setModalVisivel(false)}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </Pressable>

              <Pressable style={styles.botaoSalvar} onPress={adicionarTarefa}>
                <Text style={styles.textoSalvar}>Adicionar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#13132b',
  },
  containerLight: {
    backgroundColor: '#f1f5f9',
  },
  conteudoPrincipal: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 96,
    gap: 18,
  },
  tituloSecaoCentro: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 1,
  },
  textoClaro: {
    color: '#0f172a',
  },
  textoSecundario: {
    color: '#475569',
  },
  header: {
    marginBottom: 6,
  },
  saudacao: {
    marginBottom: 20,
  },
  ola: {
    color: '#f8fafc',
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  resumoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  concluidas: {
    gap: 4,
  },
  qtdTarefas: {
    color: '#f8fafc',
    fontSize: 30,
    fontWeight: '600',
  },
  fraseTarefas: {
    color: '#94a3b8',
    fontSize: 14,
    letterSpacing: 0.6,
  },
  grafico: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 6,
    borderColor: '#6366f1',
    backgroundColor: '#1a1a3a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  graficoLight: {
    backgroundColor: '#e2e8f0',
  },
  textoGrafico: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: '700',
  },
  main: {
    flex: 1,
  },
  titutoFiltro: {
    marginBottom: 10,
  },
  labelSecao: {
    color: '#94a3b8',
    fontSize: 14,
    letterSpacing: 1.5,
  },
  linhaFiltros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  botaoFiltro: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#2a2a4a',
    backgroundColor: 'transparent',
  },
  botaoFiltroLight: {
    borderColor: '#cbd5e1',
  },
  botaoFiltroAtivo: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  textoFiltro: {
    color: '#cbd5e1',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  textoFiltroAtivo: {
    color: '#ffffff',
    fontWeight: '600',
  },
  listaTarefas: {
    gap: 14,
  },
  blocoMes: {
    gap: 10,
  },
  nomeMes: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: '500',
    letterSpacing: 1,
  },
  cardVazio: {
    backgroundColor: '#1c1d33',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  textoVazio: {
    color: '#94a3b8',
    fontSize: 14,
  },
  cardTarefa: {
    backgroundColor: '#1c1d33',
    borderRadius: 22,
    padding: 18,
  },
  cardLight: {
    backgroundColor: '#ffffff',
  },
  topoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  circuloTarefa: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#6366f1',
    marginTop: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circuloConcluido: {
    backgroundColor: '#6366f1',
  },
  detalhesTarefa: {
    flex: 1,
    gap: 8,
  },
  nomeTarefa: {
    color: '#f1f5f9',
    fontSize: 20,
    fontWeight: '500',
  },
  nomeTarefaConcluida: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },
  badgeCategoria: {
    alignSelf: 'flex-start',
    backgroundColor: '#252642',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeLight: {
    backgroundColor: '#e2e8f0',
  },
  categoriaTarefa: {
    color: '#cbd5e1',
    fontSize: 12,
  },
  rodapeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  metaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  horario: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  pontoPrioridade: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  prioridade: {
    fontSize: 14,
    fontWeight: '500',
  },
  diaTexto: {
    color: '#64748b',
    fontSize: 13,
  },
  areaMenu: {
    alignItems: 'flex-end',
    gap: 6,
  },
  botaoMenu: {
    padding: 4,
  },
  botaoExcluir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#3b1822',
    borderWidth: 1,
    borderColor: '#7f1d1d',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  textoExcluir: {
    color: '#fca5a5',
    fontSize: 12,
    fontWeight: '600',
  },
  botaoAdicionarTarefa: {
    alignSelf: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 999,
    marginTop: 4,
  },
  textoBotaoAdicionar: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  statsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 24,
  },
  resumoStats: {
    alignItems: 'center',
    gap: 6,
  },
  anelGrande: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 16,
    borderColor: '#6366f1',
    backgroundColor: '#171733',
    alignItems: 'center',
    justifyContent: 'center',
  },
  anelLight: {
    backgroundColor: '#e2e8f0',
  },
  percentualGrande: {
    color: '#f8fafc',
    fontSize: 46,
    fontWeight: '700',
  },
  mensagensStats: {
    alignItems: 'center',
    gap: 12,
  },
  mensagemPrincipal: {
    color: '#f8fafc',
    fontSize: 21,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 28,
  },
  mensagemSecundaria: {
    color: '#f8fafc',
    fontSize: 19,
    fontWeight: '500',
    textAlign: 'center',
  },
  destaqueRitmo: {
    color: '#6366f1',
    fontWeight: '700',
  },
  settingsContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 22,
  },
  secaoTema: {
    marginTop: 36,
    gap: 20,
  },
  labelTema: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '500',
    letterSpacing: 1,
  },
  iconesTema: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  botaoTema: {
    padding: 10,
    borderRadius: 16,
  },
  botaoTemaAtivoEscuro: {
    backgroundColor: '#1c1d33',
  },
  botaoTemaAtivoClaro: {
    backgroundColor: '#e2e8f0',
  },
  caixaBotaoAdicionar: {
    position: 'absolute',
    right: 22,
    bottom: 78,
  },
  botaoAdicionar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  mais: {
    color: '#ffffff',
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '400',
  },
  barraInferior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#1c1d33',
    borderTopWidth: 1,
    borderTopColor: '#2a2a4a',
    paddingVertical: 12,
  },
  barraInferiorLight: {
    backgroundColor: '#ffffff',
    borderTopColor: '#cbd5e1',
  },
  itemBarra: {
    paddingHorizontal: 18,
    paddingVertical: 4,
  },
  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    padding: 22,
  },
  caixaModal: {
    backgroundColor: '#1c1d33',
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  tituloModal: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#13132b',
    color: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  linhaPrioridadesModal: {
    flexDirection: 'row',
    gap: 8,
  },
  inputMetade: {
    flex: 1,
  },
  chipPrioridade: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2a2a4a',
    alignItems: 'center',
  },
  chipImportante: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2a2a4a',
  },
  chipImportanteAtivo: {
    borderColor: '#fbbf24',
    backgroundColor: '#252642',
  },
  textoChipPrioridade: {
    color: '#e2e8f0',
    fontSize: 13,
  },
  acoesModal: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  botaoCancelar: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  textoCancelar: {
    color: '#94a3b8',
  },
  botaoSalvar: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
  },
  textoSalvar: {
    color: '#ffffff',
    fontWeight: '600',
  },
});