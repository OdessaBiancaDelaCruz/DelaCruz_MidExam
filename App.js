import React, {useState, useEffect} from 'react';
import {View, Text, FlatList, Button, TextInput, StyleSheet, Alert, ScrollView} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Picker} from '@react-native-picker/picker';

const penaltyPerDay = 2;

export default function App(){

const [cds,setCds] = useState([]);
const [borrowed,setBorrowed] = useState([]);
const [borrower,setBorrower] = useState("");
const [selectedCD,setSelectedCD] = useState(null);
const [totalIncome,setTotalIncome] = useState(0);
const [totalBorrowed,setTotalBorrowed] = useState(0);

useEffect(()=>{
loadData();
},[]);

useEffect(()=>{
saveData();
},[cds,borrowed,totalIncome,totalBorrowed]);

const loadData = async ()=>{
try{
const savedCds = await AsyncStorage.getItem("cds");
const savedBorrowed = await AsyncStorage.getItem("borrowed");
const income = await AsyncStorage.getItem("income");
const borrowedCount = await AsyncStorage.getItem("borrowedCount");

if(savedCds){
setCds(JSON.parse(savedCds));
}else{
setCds([
{id:1,title:"Thriller",artist:"Michael Jackson",copies:3},
{id:2,title:"Back in Black",artist:"AC/DC",copies:2},
{id:3,title:"25",artist:"Adele",copies:4}
]);
}

if(savedBorrowed) setBorrowed(JSON.parse(savedBorrowed));
if(income) setTotalIncome(Number(income));
if(borrowedCount) setTotalBorrowed(Number(borrowedCount));

}catch(error){
console.log(error);
}
}

const saveData = async ()=>{
await AsyncStorage.setItem("cds",JSON.stringify(cds));
await AsyncStorage.setItem("borrowed",JSON.stringify(borrowed));
await AsyncStorage.setItem("income",String(totalIncome));
await AsyncStorage.setItem("borrowedCount",String(totalBorrowed));
}

const borrowCD = ()=>{
if(!selectedCD || borrower===""){
Alert.alert("Fill all fields");
return;
}

const cd = cds.find(c=>c.id===selectedCD);

if(cd.copies===0){
Alert.alert("CD not available");
return;
}

const today = new Date();
const due = new Date();
due.setDate(today.getDate()+7);

const record = {
id:Date.now(),
title:cd.title,
borrower,
borrowDate:today.toDateString(),
dueDate:due.toDateString()
}

setBorrowed([...borrowed,record]);

setCds(cds.map(c=>{
if(c.id===selectedCD){
return {...c,copies:c.copies-1}
}
return c;
}));

setBorrower("");
setTotalBorrowed(totalBorrowed+1);
}

const returnCD = (item)=>{

const today = new Date();
const due = new Date(item.dueDate);

let penalty = 0;

if(today>due){
const diff = Math.ceil((today-due)/(1000*60*60*24));
penalty = diff*penaltyPerDay;
}

setTotalIncome(totalIncome+penalty);

setCds(cds.map(c=>{
if(c.title===item.title){
return {...c,copies:c.copies+1}
}
return c;
}));

setBorrowed(borrowed.filter(b=>b.id!==item.id));

Alert.alert("Returned",`Penalty: PHP ${penalty}`);
}

const calculatePenalty = (dueDate)=>{
const today = new Date();
const due = new Date(dueDate);

if(today>due){
const diff = Math.ceil((today-due)/(1000*60*60*24));
return diff*penaltyPerDay;
}
return 0;
}

return(
<ScrollView style={styles.container}>

<Text style={styles.title}>CD Library</Text>

<Text style={styles.subtitle}>Total Income: PHP {totalIncome}</Text>
<Text style={styles.subtitle}>Total Borrowed CDs: {totalBorrowed}</Text>

<Text style={styles.section}>Available CDs</Text>

{cds.map(cd=>(
<View key={cd.id} style={styles.card}>
<Text>{cd.title}</Text>
<Text>{cd.artist}</Text>
<Text>Copies: {cd.copies}</Text>
</View>
))}

<Text style={styles.section}>Borrow CD</Text>

<Picker
selectedValue={selectedCD}
onValueChange={(itemValue)=>setSelectedCD(itemValue)}
>
<Picker.Item label="Select CD" value={null}/>
{cds.map(cd=>(
<Picker.Item key={cd.id} label={cd.title} value={cd.id}/>
))}
</Picker>

<TextInput
placeholder="Borrower Name"
value={borrower}
onChangeText={setBorrower}
style={styles.input}
/>

<Button title="Borrow CD" onPress={borrowCD}/>

<Text style={styles.section}>Borrowed CDs</Text>

{borrowed.map(item=>(
<View key={item.id} style={styles.borrowCard}>
<Text>Title: {item.title}</Text>
<Text>Borrower: {item.borrower}</Text>
<Text>Borrow Date: {item.borrowDate}</Text>
<Text>Due Date: {item.dueDate}</Text>
<Text>Penalty: PHP {calculatePenalty(item.dueDate)}</Text>
<Button title="Return CD" onPress={()=>returnCD(item)}/>
</View>
))}

</ScrollView>
)
}

const styles = StyleSheet.create({
container:{
padding:20
},

title:{
fontSize:28,
fontWeight:"bold",
marginBottom:10
},

subtitle:{
fontSize:16
},

section:{
fontSize:20,
marginTop:20,
marginBottom:10,
fontWeight:"bold"
},

card:{
padding:10,
backgroundColor:"#e6f2ff",
marginBottom:10
},

borrowCard:{
padding:10,
backgroundColor:"#ffe6e6",
marginBottom:10
},

input:{
borderWidth:1,
padding:8,
marginVertical:10
}
});
