
import {
    CameraView,
    useCameraPermissions,
} from 'expo-camera';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

const materiales: Record<string, string> = {
  'B-02': 'Bocina',
  'C-11': 'Colchoneta',
  'S-04': 'Silla',
  'CU-03': 'Cubo escénico',
};

type Etapa = 'escanear' | 'confirmar' | 'finalizado';

export default function EscanearScreen() {
  const router = useRouter();
  const [permiso, solicitarPermiso] =
    useCameraPermissions();

  const [etapa, setEtapa] = useState<Etapa>('escanear');
  const [codigo, setCodigo] = useState('');

  const nombreMaterial = materiales[codigo];

  function procesarCodigo(data: string) {
    if (etapa !== 'escanear') return;

    setCodigo(data.trim());
    setEtapa('confirmar');
  }

  function volverAEscanear() {
    setCodigo('');
    setEtapa('escanear');
  }

  function confirmar() {
    if (!nombreMaterial) return;

    // Simulación: no se crea un préstamo real.
    setEtapa('finalizado');
  }

  if (!permiso) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Preparando cámara...</Text>
      </View>
    );
  }

  if (!permiso.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Permiso de cámara</Text>
        <Text style={styles.description}>
          CasAzul necesita utilizar la cámara
          para leer los códigos QR de los materiales.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => solicitarPermiso()}
        >
          <Text style={styles.primaryText}>
            Permitir acceso a la cámara
          </Text>
        </Pressable>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {etapa === 'escanear' && (
        <>
          <Text style={styles.title}>
            Escanear código QR
          </Text>
          <Text style={styles.description}>
            Apunta la cámara al código QR del material.
          </Text>

          <View style={styles.cameraContainer}>
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ['qr'],
              }}
              onBarcodeScanned={({ data }) =>
                procesarCodigo(data)
              }
            />

            <View
              pointerEvents="none"
              style={styles.cameraOverlay}
            >
              <Text style={styles.scanHint}>
                Apunta al código QR
              </Text>
            </View>
          </View>
        </>
      )}

      {etapa === 'confirmar' && (
        <>
          <Text style={styles.title}>
            Confirmar material
          </Text>
          <Text style={styles.description}>
            Verifica que el material identificado
            corresponda al que deseas utilizar.
          </Text>

          <View style={styles.card}>
            <Text style={styles.emoji}>
              {nombreMaterial === 'Bocina' ? '🔊' : '📦'}
            </Text>

            <Text style={styles.materialName}>
              {nombreMaterial || 'Material desconocido'}
            </Text>

            <Text style={styles.label}>
              Identificador del material
            </Text>
            <Text style={styles.code}>{codigo}</Text>

            <Text
              style={[
                styles.status,
                { color: nombreMaterial ? '#18764B' : '#A52323' },
              ]}
            >
              {nombreMaterial
                ? 'Material reconocido'
                : 'Código no registrado'}
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={styles.cancelButton}
              onPress={volverAEscanear}
            >
              <Text style={styles.cancelText}>
                Volver a escanear
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.confirmButton,
                !nombreMaterial && styles.disabledButton,
              ]}
              disabled={!nombreMaterial}
              onPress={confirmar}
            >
              <Text style={styles.confirmText}>
                Confirmar
              </Text>
            </Pressable>
          </View>

          <Text style={styles.note}>
            La confirmación es de demostración.
            Aún no registra ni autoriza préstamos.
          </Text>
        </>
      )}

      {etapa === 'finalizado' && (
        <>
          <View style={styles.card}>
            <Text style={styles.emoji}>✅</Text>
            <Text style={styles.materialName}>
              Confirmación de prueba completada
            </Text>
            <Text style={styles.label}>
              {nombreMaterial} — {codigo}
            </Text>
            <Text style={styles.note}>
              El flujo de confirmación funciona.
              No se ha registrado un préstamo
              ni se ha modificado el inventario.
            </Text>
          </View>

          <Pressable
            style={styles.primaryButton}
            onPress={volverAEscanear}
          >
            <Text style={styles.primaryText}>
              Escanear otro material
            </Text>
          </Pressable>
        </>
      )}

      <Pressable
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>
          Volver a la pantalla principal
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },
  content: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 55,
    paddingBottom: 40,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#0752A3',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#526C88',
    lineHeight: 23,
    marginBottom: 25,
  },
  cameraContainer: {
    height: 350,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 25,
    backgroundColor: '#17324D',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 20,
  },
  scanHint: {
    color: '#FFFFFF',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 10,
    borderRadius: 8,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    marginBottom: 25,
    elevation: 3,
  },
  emoji: {
    fontSize: 45,
    marginBottom: 14,
  },
  materialName: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#073B78',
    textAlign: 'center',
    marginBottom: 18,
  },
  label: {
    fontSize: 15,
    color: '#526C88',
    textAlign: 'center',
  },
  code: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#0752A3',
    marginTop: 8,
  },
  status: {
    marginTop: 18,
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#DCE5F0',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: '#315777',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 13,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#0752A3',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: '#9BAFC6',
  },
  confirmText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  note: {
    color: '#66788C',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#0752A3',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 14,
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  backButton: {
    borderWidth: 1,
    borderColor: '#0752A3',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  backText: {
    color: '#0752A3',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
