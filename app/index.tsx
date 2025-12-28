import { Audio } from "expo-av";
import { useMemo, useState } from "react";
import { Image, Modal, SectionList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import JINGLES_DATA from "../assets/data/jingles.json";

const S3_BASE_URL = "https://jingle-app.s3.eu-north-1.amazonaws.com";

export default function IndexScreen() {
  const [currentSound, setCurrentSound] = useState<Audio.Sound | null>(null);
  const [modalImage, setModalImage] = useState<string | null>(null);

  const sections = useMemo(() => {
    const groups: { [key: string]: any[] } = {};
    JINGLES_DATA.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return Object.keys(groups).map((key) => ({ title: key, data: groups[key] }));
  }, []);

  async function playJingle(item: any) {
    try {
      if (currentSound) await currentSound.unloadAsync();

      if (item.image) {
        setModalImage(`${S3_BASE_URL}/${item.image}`);
        setTimeout(() => setModalImage(null), 3000);
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: `${S3_BASE_URL}/${item.file}` },
        { shouldPlay: true }
      );
      setCurrentSound(sound);
    } catch (err) {
      console.error("Error playing audio", err);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.file}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item} onPress={() => playJingle(item)}>
            <Text style={styles.itemText}>{item.name}</Text>
          </TouchableOpacity>
        )}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.header}>{title}</Text>
        )}
        contentContainerStyle={styles.container}
      />

      <Modal visible={!!modalImage} transparent={true} animationType="fade">
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setModalImage(null)}
        >
          <View style={styles.modalContent}>
            {modalImage && <Image source={{ uri: modalImage }} style={styles.popupImage} />}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 50 },
  header: { fontSize: 18, fontWeight: "bold", backgroundColor: "#f0f0f0", padding: 10 },
  item: { padding: 15, borderBottomWidth: 1, borderColor: "#ddd" },
  itemText: { fontSize: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)", 
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: { width: 320, height: 320, backgroundColor: "white", borderWidth: 2, borderColor: "black", borderRadius: 20, overflow: "hidden" },
  popupImage: { width: "100%", height: "100%", resizeMode: "cover" },
});
