
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function HomeScreen() {
  const [matricula, setMatricula] = useState('');
  const router = useRouter();

  function ingresar() {
    // Verificar que se haya escrito una matrícula.
    if (!matricula.trim()) {
      Alert.alert(
        'Matrícula requerida',
        'Ingresa tu matrícula para continuar.'
      );
      return;
    }

    // Navegación temporal.
    // Todavía no validamos matrículas institucionales.
    router.push('/catalogo');
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.logo}>CasAzul</Text>

        <Text style={styles.institution}>
          Escuela de Artes Escénicas y Audiovisuales
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>
          Bienvenido a CasAzul
        </Text>

        <Text style={styles.description}>
          Ingresa tu matrícula institucional
        </Text>

        <Text style={styles.label}>
          Matrícula
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Ingresa tu matrícula"
          placeholderTextColor="#8895A7"
          value={matricula}
          onChangeText={setMatricula}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Pressable
          style={styles.button}
          onPress={ingresar}
        >
          <Text style={styles.buttonText}>
            Ingresar
          </Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>
        Sistema institucional de préstamo de utilería
      </Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
    justifyContent: 'center',
    padding: 24,
  },

  header: {
    alignItems: 'center',
    marginBottom: 35,
  },

  logo: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#0752A3',
  },

  institution: {
    fontSize: 14,
    color: '#42617D',
    textAlign: 'center',
    marginTop: 7,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 24,
    elevation: 4,
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#073B78',
  },

  description: {
    fontSize: 15,
    color: '#62748A',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 28,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#073B78',
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: '#CCD8E6',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    color: '#17324D',
    marginBottom: 22,
  },

  button: {
    backgroundColor: '#0752A3',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#7B8A9A',
    marginTop: 35,
  },
});
