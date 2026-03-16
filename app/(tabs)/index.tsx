import { useState } from "react";
import { View, Text, Button, TextInput, ScrollView } from "react-native";

const penaltyPerDay = 2;

export default function HomeScreen() {

const [cds,setCds] = useState([
{id:1,title:"Thriller",artist:"Michael Jackson",copies:3},
{id:2,title:"Back in Black",artist:"AC/DC",copies:2},
{id:3,title:"25",artist:"Adele",copies:4}
]);

const [borrowed,setBorrowed] = useState([]);
const [borrower,setBorrower] = useState("");
const [selected,setSelected] = useState(null);

const [totalIncome,setTotalIncome] = useState(0);
const [totalBorrowed,setTotalBorrowed] = useState(0);

const borrowCD = ()=>{

const cd = cds.find(c=>c.id===selected);

if(!cd || borrower===""){
alert("Fill all fields");
return;
}

if(cd.copies===0){
alert("CD not available");
return;
}

const today = new Date();
const due = new Date();
due.setDate(today.getDate()+7);

setBorrowed([...borrowed,{
id:Date.now(),
cdId:cd.id,
title:cd.title,
borrower,
borrowDate:today.toDateString(),
dueDate:due.toDateString()
}]);

setCds(cds.map(c=>{
if(c.id===selected){
return {...c,copies:c.copies-1}
}
return c;
}));

setBorrower("");
setTotalBorrowed(totalBorrowed + 1);
};

const returnCD = (item)=>{

const today = new Date();
const due = new Date(item.dueDate);

let penalty = 0;

if(today > due){
const daysLate = Math.ceil((today-due)/(1000*60*60*24));
penalty = daysLate * penaltyPerDay;
}

setTotalIncome(totalIncome + penalty);

alert("Penalty: PHP " + penalty);

setCds(cds.map(c=>{
if(c.id === item.cdId){
return {...c,copies:c.copies+1}
}
return c;
}));

setBorrowed(borrowed.filter(b=>b.id!==item.id));
};

return(

<ScrollView style={{padding:20}}>

<Text style={{fontSize:28,fontWeight:"bold"}}>CD Library</Text>

<Text style={{marginTop:10}}>Total Borrowed CDs: {totalBorrowed}</Text>
<Text>Total Penalty Income: PHP {totalIncome}</Text>

<Text style={{fontSize:20,marginTop:20}}>Available CDs</Text>

{cds.map(cd=>(
<View key={cd.id} style={{backgroundColor:"#dbeafe",padding:10,margin:5}}>
<Text>{cd.title}</Text>
<Text>{cd.artist}</Text>
<Text>Copies: {cd.copies}</Text>

<Button title="Select" onPress={()=>setSelected(cd.id)}/>
</View>
))}

<Text style={{fontSize:20,marginTop:20}}>Borrow CD</Text>

<TextInput
placeholder="Borrower Name"
value={borrower}
onChangeText={setBorrower}
style={{borderWidth:1,padding:8,marginVertical:10}}
/>

<Button title="Borrow CD" onPress={borrowCD}/>

<Text style={{fontSize:20,marginTop:20}}>Borrowed CDs</Text>

{borrowed.map(b=>(
<View key={b.id} style={{backgroundColor:"#fee2e2",padding:10,margin:5}}>

<Text>Title: {b.title}</Text>
<Text>Borrower: {b.borrower}</Text>
<Text>Borrow Date: {b.borrowDate}</Text>
<Text>Due Date: {b.dueDate}</Text>

<Button
title="Return CD"
onPress={()=>returnCD(b)}
/>

</View>
))}

</ScrollView>

);
}
