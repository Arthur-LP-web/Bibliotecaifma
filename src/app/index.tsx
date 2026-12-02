
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const GREEN = "#ff0000";
const DARK_GREEN = "#006B32";
const API_URL = "http://127.0.0.1:8000";

type Livro = {
  id: number;
  titulo: string;
  autor: string;
  categoria: string;
  ano: number;
};

export default function App() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [ano, setAno] = useState("");
  const [cadastrando, setCadastrando] = useState(false);

  const [editandoId, setEditandoId] = useState<number | null>(null);

  useEffect(() => {
    buscarLivros();
  }, []);

  // GET - BUSCAR LIVROS
  async function buscarLivros() {
    try {
      setCarregando(true);

      const resposta = await fetch(`${API_URL}/livros`);

      if (!resposta.ok) {
        throw new Error("Erro ao buscar livros");
      }

      const dados = await resposta.json();

      setLivros(dados);
      setErro("");
    } catch (error) {
      setErro("Não foi possível conectar à API.");
      console.log(error);
    } finally {
      setCarregando(false);
    }
  }

  // POST E PUT - SALVAR LIVRO
  async function salvarLivro() {
    if (
      !titulo.trim() ||
      !autor.trim() ||
      !categoria.trim() ||
      !ano.trim()
    ) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    const anoNumero = Number(ano);

    if (!Number.isInteger(anoNumero) || anoNumero <= 0) {
      Alert.alert("Atenção", "Digite um ano válido.");
      return;
    }

    try {
      setCadastrando(true);

      const editando = editandoId !== null;

      const url = editando
        ? `${API_URL}/livros/${editandoId}`
        : `${API_URL}/livros`;

      const resposta = await fetch(url, {
        method: editando ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          titulo: titulo.trim(),
          autor: autor.trim(),
          categoria: categoria.trim(),
          ano: anoNumero,
        }),
      });

      if (!resposta.ok) {
        throw new Error("Erro ao salvar livro");
      }

      Alert.alert(
        "Sucesso",
        editando
          ? "Livro atualizado com sucesso!"
          : "Livro cadastrado com sucesso!"
      );

      limparFormulario();
      await buscarLivros();
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar o livro.");
      console.log(error);
    } finally {
      setCadastrando(false);
    }
  }

  // CARREGAR DADOS PARA EDIÇÃO
  function editarLivro(livro: Livro) {
    setTitulo(livro.titulo);
    setAutor(livro.autor);
    setCategoria(livro.categoria);
    setAno(String(livro.ano));
    setEditandoId(livro.id);

    Alert.alert(
      "Editar livro",
      "Altere os campos no formulário e clique em Salvar alterações."
    );
  }

  // LIMPAR FORMULÁRIO
  function limparFormulario() {
    setTitulo("");
    setAutor("");
    setCategoria("");
    setAno("");
    setEditandoId(null);
  }

  // DELETE - EXCLUIR LIVRO
  async function excluirLivro(id: number) {
    try {
      const resposta = await fetch(`${API_URL}/livros/${id}`, {
        method: "DELETE",
      });

      if (!resposta.ok) {
        throw new Error("Erro ao excluir livro");
      }

      Alert.alert("Sucesso", "Livro excluído com sucesso!");

      await buscarLivros();
    } catch (error) {
      Alert.alert("Erro", "Não foi possível excluir o livro.");
      console.log(error);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.screen}>
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.logo}>IFMA</Text>
              <Text style={styles.title}>Biblioteca IFMA</Text>
              <Text style={styles.subtitle}>
                Seu conhecimento começa aqui
              </Text>
            </View>

            <View style={styles.notification}>
              <Text style={styles.notificationIcon}>🔔</Text>
            </View>
          </View>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchText}>
              Pesquisar livros, autores, temas...
            </Text>
          </View>

          <View style={styles.banner}>
            <View style={styles.bannerTextArea}>
              <Text style={styles.bannerTitle}>
                Explore nossa biblioteca
              </Text>

              <Text style={styles.bannerSubtitle}>
                Milhares de títulos disponíveis para você!
              </Text>

              <TouchableOpacity style={styles.bannerButton}>
                <Text style={styles.bannerButtonText}>Ver acervo</Text>
              </TouchableOpacity>
            </View>

            <Image
              source={{
                uri: "https://cdn-icons-png.flaticon.com/512/2232/2232688.png",
              }}
              style={styles.bannerImage}
            />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Livros em destaque</Text>
            <Text style={styles.seeAll}>Ver todos</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            <Text style={[styles.category, styles.categoryActive]}>
              Todos
            </Text>
            <Text style={styles.category}>Tecnologia</Text>
            <Text style={styles.category}>Educação</Text>
            <Text style={styles.category}>Ciências</Text>
            <Text style={styles.category}>Gestão</Text>
            <Text style={styles.category}>Romance</Text>
          </ScrollView>

          {/* FORMULÁRIO */}
          <View style={styles.formulario}>
            <Text style={styles.formularioTitulo}>
              {editandoId !== null
                ? "Editar livro"
                : "Cadastrar novo livro"}
            </Text>

            <TextInput
              style={styles.campo}
              placeholder="Título do livro"
              placeholderTextColor="#888888"
              value={titulo}
              onChangeText={setTitulo}
            />

            <TextInput
              style={styles.campo}
              placeholder="Nome do autor"
              placeholderTextColor="#888888"
              value={autor}
              onChangeText={setAutor}
            />

            <TextInput
              style={styles.campo}
              placeholder="Categoria"
              placeholderTextColor="#888888"
              value={categoria}
              onChangeText={setCategoria}
            />

            <TextInput
              style={styles.campo}
              placeholder="Ano de publicação"
              placeholderTextColor="#888888"
              value={ano}
              onChangeText={setAno}
              keyboardType="numeric"
              maxLength={4}
            />

            <TouchableOpacity
              style={styles.botaoCadastrar}
              onPress={salvarLivro}
              disabled={cadastrando}
            >
              <Text style={styles.textoBotaoCadastrar}>
                {cadastrando
                  ? "Salvando..."
                  : editandoId !== null
                  ? "Salvar alterações"
                  : "Cadastrar livro"}
              </Text>
            </TouchableOpacity>

            {editandoId !== null && (
              <TouchableOpacity
                style={styles.botaoCancelar}
                onPress={limparFormulario}
              >
                <Text style={styles.textoCancelar}>
                  Cancelar edição
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* LISTA DE LIVROS */}
          {carregando ? (
            <ActivityIndicator size="large" color={GREEN} />
          ) : erro ? (
            <Text>{erro}</Text>
          ) : livros.length === 0 ? (
            <Text>Nenhum livro cadastrado.</Text>
          ) : (
            livros.map((livro) => (
              <BookCard
                key={livro.id}
                title={livro.titulo}
                author={livro.autor}
                category={livro.categoria}
                year={livro.ano}
                onEditar={() => editarLivro(livro)}
                onExcluir={() => excluirLivro(livro.id)}
              />
            ))
          )}
        </ScrollView>

        <View style={styles.bottomNav}>
          <NavItem icon="🏠" label="Início" active />
          <NavItem icon="📖" label="Meus Livros" />
          <NavItem icon="✍️" label="Empréstimos" />
          <NavItem icon="👤" label="Perfil" />
        </View>
      </View>
    </SafeAreaView>
  );
}

// CARTÃO DO LIVRO
type BookCardProps = {
  title: string;
  author: string;
  category: string;
  year: number;
  onEditar: () => void;
  onExcluir: () => void;
};

function BookCard({
  title,
  author,
  category,
  year,
  onEditar,
  onExcluir,
}: BookCardProps) {
  return (
    <View style={styles.bookCard}>
      <Image
        source={{
          uri: "https://cdn-icons-png.flaticon.com/512/2232/2232688.png",
        }}
        style={styles.bookImage}
      />

      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{title}</Text>
        <Text style={styles.bookAuthor}>Autor: {author}</Text>

        <View style={styles.bookDetails}>
          <Text style={styles.available}>{category}</Text>
          <Text style={styles.dot}>●</Text>
          <Text style={styles.available}>{year}</Text>
        </View>

        <View style={styles.acoesLivro}>
          <TouchableOpacity
            style={styles.botaoEditar}
            onPress={onEditar}
          >
            <Text style={styles.textoAcao}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoExcluir}
            onPress={onExcluir}
          >
            <Text style={styles.textoAcao}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// NAVEGAÇÃO
type NavItemProps = {
  icon: string;
  label: string;
  active?: boolean;
};

function NavItem({ icon, label, active = false }: NavItemProps) {
  return (
    <TouchableOpacity style={styles.navItem}>
      <Text style={[styles.navIcon, active && styles.navIconActive]}>
        {icon}
      </Text>

      <Text style={[styles.navLabel, active && styles.navLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ESTILOS
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  content: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 110,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  logo: {
    fontSize: 22,
    fontWeight: "900",
    color: DARK_GREEN,
    marginBottom: 8,
  },

  title: {
    fontSize: 30,
    fontWeight: "900",
    color: GREEN,
  },

  subtitle: {
    fontSize: 15,
    color: "#666666",
    marginTop: 3,
  },

  notification: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
  },

  notificationIcon: {
    fontSize: 22,
  },

  searchBox: {
    height: 58,
    borderWidth: 1.5,
    borderColor: GREEN,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 26,
  },

  searchIcon: {
    fontSize: 22,
    marginRight: 10,
  },

  searchText: {
    fontSize: 16,
    color: "#888888",
  },

  banner: {
    backgroundColor: GREEN,
    borderRadius: 18,
    padding: 20,
    minHeight: 180,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },

  bannerTextArea: {
    flex: 1,
  },

  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
    width: 190,
  },

  bannerSubtitle: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 12,
    width: 190,
    lineHeight: 23,
  },

  bannerButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 18,
  },

  bannerButtonText: {
    color: GREEN,
    fontSize: 15,
    fontWeight: "800",
  },

  bannerImage: {
    width: 125,
    height: 125,
    resizeMode: "contain",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111111",
  },

  seeAll: {
    color: GREEN,
    fontSize: 16,
    fontWeight: "800",
  },

  categoryScroll: {
    marginBottom: 18,
  },

  category: {
    backgroundColor: "#EFEFEF",
    color: "#555555",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 22,
    fontSize: 15,
    fontWeight: "600",
    marginRight: 10,
  },

  categoryActive: {
    backgroundColor: GREEN,
    color: "#FFFFFF",
  },

  formulario: {
    backgroundColor: "#F5F5F5",
    borderRadius: 18,
    padding: 18,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#E1E1E1",
  },

  formularioTitulo: {
    fontSize: 21,
    fontWeight: "900",
    color: GREEN,
    marginBottom: 15,
  },

  campo: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: "#222222",
    marginBottom: 12,
  },

  botaoCadastrar: {
    backgroundColor: GREEN,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
  },

  textoBotaoCadastrar: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },

  botaoCancelar: {
    backgroundColor: "#666666",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  textoCancelar: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  bookCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
    minHeight: 118,
  },

  bookImage: {
    width: 65,
    height: 82,
    borderRadius: 12,
    marginRight: 12,
    resizeMode: "contain",
  },

  bookInfo: {
    flex: 1,
  },

  bookTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111111",
  },

  bookAuthor: {
    fontSize: 14,
    color: "#666666",
    marginTop: 5,
  },

  bookDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  dot: {
    color: GREEN,
    fontSize: 18,
    marginHorizontal: 6,
  },

  available: {
    fontSize: 14,
    color: "#555555",
  },

  acoesLivro: {
    flexDirection: "row",
    marginTop: 12,
    gap: 8,
  },

  botaoEditar: {
    backgroundColor: "#006B32",
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 8,
  },

  botaoExcluir: {
    backgroundColor: GREEN,
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 8,
  },

  textoAcao: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 12,
  },

  bottomNav: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E2E2",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 8,
  },

  navItem: {
    alignItems: "center",
    justifyContent: "center",
    width: 80,
  },

  navIcon: {
    fontSize: 28,
    color: "#666666",
  },

  navIconActive: {
    color: GREEN,
  },

  navLabel: {
    fontSize: 12,
    color: "#555555",
    marginTop: 4,
  },

  navLabelActive: {
    color: GREEN,
    fontWeight: "900",
  },
});
