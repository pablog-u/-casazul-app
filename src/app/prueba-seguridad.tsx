
import { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useRouter } from 'expo-router';

import {
    signInAnonymously,
    signOut,
} from 'firebase/auth';

import {
    collection,
    getDocsFromServer,
} from 'firebase/firestore';

import { auth, db } from '../services/firebase';

export default function PruebaSeguridadScreen() {
  const router = useRouter();

  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState(
    'Presiona el botón para probar los permisos.'
  );
  const [resultado, setResultado] = useState<
    'pendiente' | 'correcto' | 'fallo'
  >('pendiente');

  async function probarSeguridad() {
    setCargando(true);
    setResultado('pendiente');
    setMensaje('Preparando sesión anónima...');

    try {
      // Garantizar que la prueba no use
      // los permisos de un administrador.
      if (auth.currentUser) {
        await signOut(auth);
      }

      const sesion = await signInAnonymously(auth);

      if (!sesion.user.isAnonymous) {
        throw new Error('No se obtuvo una sesión anónima.');
      }

      setMensaje('Intentando acceder a inventario_demo...');

      // Esta consulta debe ser rechazada por Firestore.
      await getDocsFromServer(
        collection(db, 'inventario_demo')
      );

      // Si llega aquí, la lectura fue permitida.
      setResultado('fallo');
      setMensaje(
        'PRUEBA NO SUPERADA: Firebase permitió ' +
        'consultar inventario_demo desde una sesión anónima.'
      );
    } catch (error: unknown) {
      const codigo =
        error &&
        typeof error === 'object' &&
        'code' in error
          ? String(error.code)
          : 'desconocido';

      if (codigo === 'permission-denied') {
        setResultado('correcto');
        setMensaje(
          'PRUEBA SUPERADA: Firebase rechazó ' +
          'correctamente el acceso no autorizado. ' +
          'Código: permission-denied'
        );
      } else {
        setResultado('fallo');
        setMensaje(
          'La prueba no pudo completarse. Error: ' +
          codigo
        );
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Prueba de seguridad
      </Text>

      <Text style={styles.subtitle}>
        Control de acceso a Firestore
      </Text>

      <View style={styles.card}>
        <Text style={styles.icon}>
          {resultado === 'correcto'
            ? '✅'
            : resultado === 'fallo'
            ? '⚠️'
            : '🔒'}
        </Text>

        <Text style={styles.message}>
          {mensaje}
        </Text>
      </View>

      {cargando && (
        <ActivityIndicator
          size="large"
          color="#0752A3"
        />
      )}

      <Pressable
        style={styles.button}
        disabled={cargando}
        onPress={probarSeguridad}
      >
        <Text style={styles.buttonText}>
          Probar acceso no autorizado
        </Text>
      </Pressable>

      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>
          Volver a la pantalla principal
        </Text>
      </Pressable>

      <Text style={styles.note}>
        Esta prueba es de solo lectura.
        No modifica ningún documento.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
    padding: 24,
    paddingTop: 55,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#0752A3',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#526C88',
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 25,
    alignItems: 'center',
    marginBottom: 25,
    elevation: 2,
  },
  icon: {
    fontSize: 45,
    marginBottom: 15,
  },
  message: {
    fontSize: 16,
    color: '#073B78',
    textAlign: 'center',
    lineHeight: 24,
  },
  button: {
    backgroundColor: '#0752A3',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
  },
  backButton: {
    borderWidth: 1,
    borderColor: '#0752A3',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  backText: {
    color: '#0752A3',
    fontWeight: 'bold',
  },
  note: {
    color: '#66788C',
    textAlign: 'center',
    marginTop: 25,
    fontSize: 12,
    lineHeight: 19,
  },
});
