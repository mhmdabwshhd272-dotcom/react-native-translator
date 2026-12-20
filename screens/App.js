import React, { useState } from "react";
import { StyleSheet, Text, View, TextInput, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { Appbar } from "react-native-paper";
import * as Speech from "expo-speech";
import * as Clipboard from "expo-clipboard";
import { Picker } from "@react-native-picker/picker";

const LANGUAGES = [
  { label: "العربية - العراقية", code: "ar-IQ", base: "ar" },
  { label: "العربية - المصرية", code: "ar-EG", base: "ar" },
  { label: "العربية - السعودية", code: "ar-SA", base: "ar" },
  { label: "العربية - السورية", code: "ar-SY", base: "ar" },
  { label: "العربية - اللبنانية", code: "ar-LB", base: "ar" },
  { label: "العربية - الأردنية", code: "ar-JO", base: "ar" },
  { label: "العربية - الفلسطينية", code: "ar-PS", base: "ar" },
  { label: "العربية - اليمنية", code: "ar-YE", base: "ar" },
  { label: "العربية - العمانية", code: "ar-OM", base: "ar" },
  { label: "العربية - الإماراتية", code: "ar-AE", base: "ar" },
  { label: "العربية - القطرية", code: "ar-QA", base: "ar" },
  { label: "العربية - البحرينية", code: "ar-BH", base: "ar" },
  { label: "العربية - الكويتية", code: "ar-KW", base: "ar" },
  { label: "العربية - المغربية", code: "ar-MA", base: "ar" },
  { label: "العربية - الجزائرية", code: "ar-DZ", base: "ar" },
  { label: "العربية - التونسية", code: "ar-TN", base: "ar" },
  { label: "العربية - الليبية", code: "ar-LY", base: "ar" },
  { label: "العربية - السودانية", code: "ar-SD", base: "ar" },
  { label: "العربية - الموريتانية", code: "ar-MR", base: "ar" },
  { label: "العربية - الصومالية", code: "ar-SO", base: "ar" },
  { label: "العربية - الجيبوتية", code: "ar-DJ", base: "ar" },
  { label: "العربية - جزر القمر", code: "ar-KM", base: "ar" },
  { label: "العربية - فصحى", code: "ar", base: "ar" },
  { label: "English", code: "en", base: "en" },
  { label: "Spanish", code: "es", base: "es" },
  { label: "French", code: "fr", base: "fr" },
  { label: "German", code: "de", base: "de" },
  { label: "Italian", code: "it", base: "it" },
  { label: "Turkish", code: "tr", base: "tr" },
  { label: "Russian", code: "ru", base: "ru" },
  { label: "Chinese", code: "zh", base: "zh" },
  { label: "Japanese", code: "ja", base: "ja" },
  { label: "Korean", code: "ko", base: "ko" },
  { label: "Hindi", code: "hi", base: "hi" },
  { label: "Persian", code: "fa", base: "fa" },
  { label: "Kurdish", code: "ku", base: "ku" },
];

const DIALECT_WORDS = {
  "ar-IQ": { "ماذا": "شنو", "لماذا": "ليش", "الآن": "هسه", "كثير": "هـواي", "اذهب": "روح", "تعال": "تعال", "جميل": "حلو", "نعم": "اي", "لا": "لا", "بيت": "بيت", "ماء": "مي", "أريد": "اريد" },
  "ar-EG": { "ماذا": "ايه", "لماذا": "ليه", "الآن": "دلوقتي", "كثير": "اوي", "اذهب": "روح", "جميل": "حلو", "نعم": "ايوه", "أريد": "عايز", "ماء": "مية" },
  "ar-SA": { "ماذا": "وش", "لماذا": "ليش", "الآن": "الحين", "كثير": "مرة", "جميل": "زين", "أريد": "ابغى" },
  "ar-MA": { "ماذا": "شنو", "لماذا": "علاش", "الآن": "دابا", "كثير": "بزاف", "جميل": "زوين", "أريد": "بغيت" },
  "ar-DZ": { "ماذا": "واش", "لماذا": "علاش", "الآن": "درك", "كثير": "بزاف", "جميل": "شباب" },
  "ar-TN": { "ماذا": "شنوة", "لماذا": "علاش", "الآن": "توة", "كثير": "برشا", "جميل": "مزيان" },
  "ar-SY": { "ماذا": "شو", "لماذا": "ليش", "الآن": "هلق", "كثير": "كتير", "جميل": "حلو" },
  "ar-LB": { "ماذا": "شو", "لماذا": "ليش", "الآن": "هلق", "كثير": "كتير", "جميل": "حلو" },
};

function toDialect(text, code) {
  const map = DIALECT_WORDS[code];
  if (!map) return text;
  let out = text;
  Object.keys(map).forEach(k => { out = out.split(k).join(map[k]); });
  return out;
}

export default function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [from, setFrom] = useState("en");
  const [to, setTo] = useState("ar-IQ");
  const [loading, setLoading] = useState(false);

  const getLang = (c) => LANGUAGES.find(l => l.code === c) || LANGUAGES[0];

  const translate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const fromBase = getLang(from).base;
      const toBase = getLang(to).base;
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(input)}&langpair=${fromBase}|${toBase}`);
      const data = await res.json();
      let translated = data.responseData?.translatedText || "";
      translated = toDialect(translated, to);
      setOutput(translated);
    } catch (e) { Alert.alert("خطأ", "ما كدرت اترجم، جرب مرة ثانية"); }
    setLoading(false);
  };

  const speak = () => { if (output) Speech.speak(output, { language: getLang(to).base }); };
  const copy = async () => { await Clipboard.setStringAsync(output); Alert.alert("تم", "اننسخ"); };

  return (
    <View style={styles.container}>
      <Appbar.Header style={styles.header}>
        <Appbar.Content title="لهجتنا" subtitle="ترجم لأي لهجة عربية" />
      </Appbar.Header>
      <ScrollView style={styles.body}>
        <Text style={styles.label}>من:</Text>
        <View style={styles.pickerBox}><Picker selectedValue={from} onValueChange={setFrom}>{LANGUAGES.map(l => <Picker.Item key={l.code} label={l.label} value={l.code} />)}</Picker></View>
        <TextInput style={styles.input} multiline placeholder="اكتب هنا..." value={input} onChangeText={setInput} />
        <Text style={styles.label}>إلى:</Text>
        <View style={styles.pickerBox}><Picker selectedValue={to} onValueChange={setTo}>{LANGUAGES.map(l => <Picker.Item key={l.code} label={l.label} value={l.code} />)}</Picker></View>
        <TouchableOpacity style={styles.btn} onPress={translate}>{loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>ترجمة</Text>}</TouchableOpacity>
        {output ? <View style={styles.outBox}><Text style={styles.out}>{output}</Text><View style={styles.row}><TouchableOpacity style={styles.smallBtn} onPress={speak}><Text style={styles.smallText}>🔊 نطق</Text></TouchableOpacity><TouchableOpacity style={styles.smallBtn} onPress={copy}><Text style={styles.smallText}>📋 نسخ</Text></TouchableOpacity></View></View> : null}
        <Text style={styles.note}>22 لهجة عربية + كل اللغات العالمية</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { backgroundColor: "#2196F3" },
  body: { padding: 16 },
  label: { fontSize: 16, fontWeight: "bold", marginTop: 12, marginBottom: 6, textAlign: "right" },
  pickerBox: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, backgroundColor: "#f9f9f9" },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, minHeight: 120, padding: 12, textAlign: "right", marginTop: 10, fontSize: 16 },
  btn: { backgroundColor: "#2196F3", padding: 16, borderRadius: 10, alignItems: "center", marginTop: 16 },
  btnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  outBox: { backgroundColor: "#E3F2FD", padding: 14, borderRadius: 10, marginTop: 16 },
  out: { fontSize: 18, textAlign: "right" },
  row: { flexDirection: "row", justifyContent: "space-around", marginTop: 12 },
  smallBtn: { backgroundColor: "#fff", padding: 10, borderRadius: 8, borderWidth: 1, borderColor: "#2196F3" },
  smallText: { color: "#2196F3", fontWeight: "bold" },
  note: { textAlign: "center", color: "#999", marginTop: 20, marginBottom: 20 },
});
