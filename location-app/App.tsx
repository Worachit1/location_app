import React, { useState, useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, Button, TextInput, FlatList, TouchableOpacity, Modal } from "react-native";
import * as Location from "expo-location";
import MapView, { Marker, PROVIDER_DEFAULT, MapPressEvent } from "react-native-maps";

type Place = {
  id: string;
  name: string;
  desc: string;
  latitude: number;
  longitude: number;
};

type LocationCoords = {
  latitude: number;
  longitude: number;
};

export default function App() {
  const [region, setRegion] = useState<LocationCoords & { latitudeDelta: number; longitudeDelta: number }>({
    latitude: 17.803266,
    longitude: 102.747888,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [currentLocation, setCurrentLocation] = useState<LocationCoords | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [placeName, setPlaceName] = useState("");
  const [placeDesc, setPlaceDesc] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [newPlaceCoords, setNewPlaceCoords] = useState<LocationCoords | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Permission to access location was denied");
        return;
      }
    })();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      setRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (e) {
      alert("ไม่สามารถหาตำแหน่งปัจจุบันได้");
    }
  };

  const savePlace = () => {
    const coords = newPlaceCoords || currentLocation;
    if (!coords || !placeName) {
      alert("กรุณาเลือกตำแหน่งหรือหาตำแหน่ง และกรอกชื่อสถานที่");
      return;
    }
    setPlaces([
      ...places,
      {
        id: Date.now().toString(),
        name: placeName,
        desc: placeDesc,
        latitude: coords.latitude,
        longitude: coords.longitude,
      },
    ]);
    setModalVisible(false);
    setPlaceName("");
    setPlaceDesc("");
    setNewPlaceCoords(null);
  };

  const selectPlace = (place: Place) => {
    setSelectedPlace(place);
    setRegion({
      latitude: place.latitude,
      longitude: place.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <MapView
        provider={PROVIDER_DEFAULT}
        region={region}
        showsUserLocation={true}
        style={{ flex: 1 }}
        onPress={(e: MapPressEvent) => {
          const { latitude, longitude } = e.nativeEvent.coordinate;
          setNewPlaceCoords({ latitude, longitude });
          setModalVisible(true);
        }}
      >
        {currentLocation && (
          <Marker
            coordinate={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
            }}
            title="ตำแหน่งปัจจุบัน"
            pinColor="blue"
          />
        )}
        {places.map((place) => (
          <Marker
            key={place.id}
            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
            title={place.name}
            description={place.desc}
            pinColor={selectedPlace && selectedPlace.id === place.id ? "red" : "green"}
          />
        ))}
        {newPlaceCoords && (
          <Marker
            coordinate={newPlaceCoords}
            title="ตำแหน่งใหม่"
            pinColor="orange"
          />
        )}
      </MapView>
      <View style={styles.panel}>
        <Button title="หาตำแหน่งปัจจุบัน" onPress={getCurrentLocation} />
        <Button title="บันทึกสถานที่ (ตำแหน่งปัจจุบัน)" onPress={() => { setNewPlaceCoords(currentLocation); setModalVisible(true); }} />
        <Text style={{ marginTop: 10, fontWeight: "bold" }}>รายการสถานที่ที่บันทึก</Text>
        <FlatList
          data={places}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => selectPlace(item)}>
              <View style={styles.placeItem}>
                <Text style={{ fontWeight: "bold" }}>{item.name}</Text>
                <Text>{item.desc}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={{ fontWeight: "bold", fontSize: 16 }}>บันทึกสถานที่</Text>
            <Text style={{ color: "gray", marginBottom: 4 }}>
              {newPlaceCoords ? `ตำแหน่ง: ${newPlaceCoords.latitude.toFixed(5)}, ${newPlaceCoords.longitude.toFixed(5)}` : "ตำแหน่งปัจจุบัน"}
            </Text>
            <TextInput
              placeholder="ชื่อสถานที่"
              value={placeName}
              onChangeText={setPlaceName}
              style={styles.input}
            />
            <TextInput
              placeholder="คำบรรยาย"
              value={placeDesc}
              onChangeText={setPlaceDesc}
              style={styles.input}
            />
            <Button title="บันทึก" onPress={savePlace} />
            <Button title="ยกเลิก" onPress={() => { setModalVisible(false); setNewPlaceCoords(null); }} color="red" />
          </View>
        </View>
      </Modal>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 10,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    elevation: 5,
    maxHeight: "45%",
  },
  placeItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    elevation: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 8,
    marginVertical: 8,
  },
});
