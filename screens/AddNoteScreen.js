import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  Dimensions,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width } = Dimensions.get("window");
const STORAGE_KEY = "camera_notes";

const AddNoteScreen = ({ navigation, route }) => {
  const [caption, setCaption] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Lấy imageUri từ route params
  const { imageUri } = route.params || {};

  const handleSaveNote = async () => {
    // Kiểm tra xem người dùng đã nhập caption chưa
    if (!caption.trim()) {
      Alert.alert("Cảnh báo", "Vui lòng nhập ghi chú trước khi lưu!");
      return;
    }

    if (!imageUri) {
      Alert.alert("Lỗi", "Không tìm thấy ảnh để lưu!");
      return;
    }

    setIsLoading(true);

    try {
      // Tạo object ghi chú mới
      const newNote = {
        id: Date.now().toString(),
        path: imageUri,
        caption: caption.trim(),
        createdAt: new Date().toISOString(),
      };

      // Đọc danh sách ghi chú hiện có từ AsyncStorage
      const existingNotesJson = await AsyncStorage.getItem(STORAGE_KEY);
      const existingNotes = existingNotesJson
        ? JSON.parse(existingNotesJson)
        : [];

      // Thêm ghi chú mới vào đầu danh sách
      const updatedNotes = [newNote, ...existingNotes];

      // Lưu lại toàn bộ danh sách đã cập nhật vào AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));

      // Hiển thị thông báo thành công
      Alert.alert("Thành công", "Đã lưu thành công!", [
        {
          text: "OK",
          onPress: () => {
            // Tự động quay về màn hình GalleryScreen
            navigation.navigate("Gallery");
          },
        },
      ]);
    } catch (error) {
      console.error("Lỗi khi lưu ghi chú:", error);
      Alert.alert("Lỗi", "Không thể lưu ghi chú. Vui lòng thử lại!");
    } finally {
      setIsLoading(false);
    }
  };

  // Kiểm tra nếu không có ảnh
  if (!imageUri) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Không tìm thấy ảnh!</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header với Gradient */}
      <LinearGradient
        colors={["#667eea", "#764ba2"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={isLoading}
        >
          <MaterialIcons name="arrow-back" size={24} color="white" />
          <Text style={styles.backButtonText}>Trở về</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📝 Thêm ghi chú</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Hiển thị hình ảnh ở phía trên màn hình */}
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUri }} style={styles.capturedImage} />
          </View>

          {/* Ô TextInput để nhập ghi chú */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>💭 Ghi chú cho ảnh:</Text>
            <TextInput
              style={styles.captionInput}
              placeholder="Nhập mô tả cho bức ảnh này..."
              value={caption}
              onChangeText={setCaption}
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Button Lưu ghi chú với Gradient */}
          <TouchableOpacity
            style={styles.saveButtonContainer}
            onPress={handleSaveNote}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#27ae60", "#2ecc71"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveButton}
            >
              <MaterialIcons name="save" size={24} color="white" />
              <Text style={styles.saveButtonText}>
                {isLoading ? "Đang lưu..." : "Lưu ghi chú"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Button Hủy */}
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={isLoading}
            activeOpacity={0.7}
          >
            <MaterialIcons name="close" size={20} color="#e74c3c" />
            <Text style={styles.cancelButtonText}>Hủy</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backButtonText: {
    color: "white",
    fontSize: 16,
    marginLeft: 8,
    fontWeight: "500",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
  },
  placeholder: {
    width: 80, // Same width as back button to center title
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: "#e74c3c",
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "500",
  },
  imageContainer: {
    marginBottom: 25,
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    borderRadius: 16,
    backgroundColor: "white",
    padding: 8,
  },
  capturedImage: {
    width: width - 56, // Giảm để có padding trong container
    height: (width - 56) * 0.75,
    borderRadius: 12,
    backgroundColor: "#ecf0f1",
  },
  inputContainer: {
    marginBottom: 25,
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  label: {
    fontSize: 18,
    fontWeight: "600",
    color: "#2c3e50",
    marginBottom: 12,
  },
  captionInput: {
    backgroundColor: "#f8f9fa",
    borderWidth: 2,
    borderColor: "#e9ecef",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: "top",
    color: "#2c3e50",
  },
  saveButtonContainer: {
    marginBottom: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    borderRadius: 12,
  },
  saveButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  saveButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
  },
  cancelButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e74c3c",
  },
  cancelButtonText: {
    color: "#e74c3c",
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 6,
  },
});

export default AddNoteScreen;
