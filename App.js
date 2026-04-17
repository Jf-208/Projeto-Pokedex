import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, Image, TouchableOpacity, TextInput, ScrollView, Keyboard } from "react-native";
import React, { useEffect, useState } from "react";
import { MaterialCommunityIcons, FontAwesome5, Ionicons } from '@expo/vector-icons';

const colors = {
  grass: "#78C850", fire: "#F08030", water: "#6890F0", bug: "#A8B820",
  normal: "#A8A878", poison: "#A040A0", electric: "#F8D030", ground: "#E0C068",
  fairy: "#EE99AC", fighting: "#C03028", psychic: "#F85888", rock: "#B8A038",
  ghost: "#705898", ice: "#98D8D8", dragon: "#7038F8", steel: "#B8B8D0",
  dark: "#705848", flying: "#A890F0",
};

const typeIcons = {
  grass: <MaterialCommunityIcons name="leaf" size={20} color="#78C850" />,
  fire: <MaterialCommunityIcons name="fire" size={20} color="#F08030" />,
  water: <MaterialCommunityIcons name="water" size={20} color="#6890F0" />,
  electric: <MaterialCommunityIcons name="lightning-bolt" size={20} color="#F8D030" />,
  poison: <MaterialCommunityIcons name="skull" size={20} color="#A040A0" />,
  bug: <MaterialCommunityIcons name="bug" size={20} color="#A8B820" />,
  ground: <FontAwesome5 name="mountain" size={16} color="#E0C068" />,
  fairy: <Ionicons name="sparkles" size={18} color="#EE99AC" />,
  flying: <MaterialCommunityIcons name="feather" size={20} color="#A890F0" />,
  fighting: <MaterialCommunityIcons name="hand-fist" size={20} color="#C03028" />,
  psychic: <MaterialCommunityIcons name="eye" size={20} color="#F85888" />,
  rock: <FontAwesome5 name="stone" size={18} color="#B8A038" />,
  ghost: <MaterialCommunityIcons name="ghost" size={20} color="#705898" />,
  ice: <MaterialCommunityIcons name="snowflake" size={20} color="#98D8D8" />,
  dragon: <MaterialCommunityIcons name="dragon" size={20} color="#7038F8" />,
  steel: <MaterialCommunityIcons name="nut" size={20} color="#B8B8D0" />,
  dark: <MaterialCommunityIcons name="moon-waning-crescent" size={20} color="#705848" />,
  normal: <MaterialCommunityIcons name="circle-outline" size={20} color="#A8A878" />,
};

export default function App() {
  const [pokemon, setPokemon] = useState(null);
  const [id, setId] = useState(1);
  const [busca, setBusca] = useState("");
  const [historicoId, setHistoricoId] = useState([]);
  const [imgError, setImgError] = useState(false); // Novo estado para controlar erro de imagem

  const pokemonType = pokemon?.types[0]?.type?.name;
  const themeColor = colors[pokemonType] || "#333";

  useEffect(() => {
    buscarPokemon(id);
  }, [id]);

  async function buscarPokemon(parametro, ehVoltar = false) {
    if (!parametro) return;
    try {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${parametro.toString().toLowerCase().trim()}`);
      if (!response.ok) {
        alert("Pokémon não encontrado!");
        return;
      }
      const data = await response.json();
      if (!ehVoltar && pokemon && pokemon.id !== data.id) {
        setHistoricoId(prev => [pokemon.id, ...prev]);
      }
      setImgError(false); // Reseta o erro ao buscar novo
      setPokemon(data);
      setId(data.id);
      setBusca("");
      Keyboard.dismiss();
    } catch (error) {
      console.error(error);
    }
  }

  const voltarAnterior = () => {
    if (historicoId.length > 0) {
      const ultimoId = historicoId[0];
      setHistoricoId(prev => prev.slice(1));
      buscarPokemon(ultimoId, true);
    }
  };

  // Lógica para definir a URL da imagem
  const getPokemonImage = () => {
    if (!pokemon) return null;
    
    // Se der erro no GIF, ele muda para a Artwork HD
    if (imgError) {
      return pokemon.sprites.other['official-artwork'].front_default;
    }

    // Tenta primeiro o Showdown (Animado 3D para todos)
    // Usamos o nome para o Showdown, tratando casos como Urshifu
    const nameForShowdown = pokemon.name.toLowerCase();
    return `https://play.pokemonshowdown.com/sprites/ani/${nameForShowdown}.gif`;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.areaCabecalho}>
        <Image
          style={{ width: 300, height: 90}}
          source={require("./assets/logo.png")}
        />
      </View>

      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Nome ou ID..."
          placeholderTextColor="#666"
          value={busca}
          onChangeText={setBusca}
          onSubmitEditing={() => buscarPokemon(busca)}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.btnSearch} onPress={() => buscarPokemon(busca)}>
          <Text style={{ color: "#000000", fontWeight: 'bold' }}>Buscar</Text>
        </TouchableOpacity>
      </View>

      {pokemon ? (
        <>
          <View style={[styles.areaImagem, { backgroundColor: themeColor }]}>
            <View style={styles.imgPokemon}>
              <Image
                style={{ width: 250, height: 190, resizeMode: 'contain' }}
                source={{ uri: getPokemonImage() }}
                onError={() => setImgError(true)} // Se falhar o GIF, ativa o plano B
              />
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.pokedexNumber}>Nº {pokemon.id}</Text>
              <Text style={styles.pokemonName}>{pokemon.name.toUpperCase()}</Text>
              
              <View style={styles.containerTipos}>
                {pokemon.types.map((t, index) => (
                  <View key={index} style={styles.badgeTipo}>
                    <Text style={styles.textoTipo}>
                      {typeIcons[t.type.name] || "❓"} {t.type.name.toUpperCase()}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.areaBotoes}>
            <TouchableOpacity 
              style={[styles.btn, { opacity: historicoId.length === 0 ? 0.5 : 1 }]} 
              onPress={voltarAnterior}
              disabled={historicoId.length === 0}
            >
              <Text style={styles.textBtn}>Voltar</Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={[styles.btn, { backgroundColor: '#70ad37' }]} 
                onPress={() => setId(Math.floor(Math.random() * 1025) + 1)}
            >
              <Text style={[styles.textBtn, { color: '#000' }]}>Aleatório</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <Text style={{ color: '#fff' }}>Carregando...</Text>
      )}

      <StatusBar style="light" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#000",
    alignItems: "center",
    paddingTop: 50,
    paddingBottom: 30
  },
  searchBar: {
    flexDirection: 'row',
    width: '85%',
    marginVertical: 20,
    gap: 10
  },
  input: {
    flex: 1,
    backgroundColor: '#222',
    borderRadius: 12,
    color: '#fff',
    paddingHorizontal: 15,
    height: 50,
  },
  btnSearch: {
    backgroundColor: '#70ad37',
    paddingHorizontal: 15,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  areaImagem: {
    width: '85%',
    borderRadius: 30,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    Width: 20,
  },
  imgPokemon: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 25,
    width: '100%',
    height: 230,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15
  },
  infoBox: {
    alignItems: 'center',
    width: '100%'
  },
  pokedexNumber: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    fontWeight: 'bold'
  },
  pokemonName: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 10,
    textAlign: 'center'
  },
  containerTipos: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 5
  },
  badgeTipo: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  textoTipo: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14
  },
  areaBotoes: {
    flexDirection: "row",
    gap: 15,
    width: '85%'
  },
  btn: {
    flex: 1,
    height: 55,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1c8aea",
  },
  textBtn: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});