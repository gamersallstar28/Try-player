import PlayerShell from "../../components/PlayerShell";
export default PlayerShell;
export async function getServerSideProps({params}){const [t,id,s,e,...rest]=params.parts||[];if(!["movie","tv","anime"].includes(t)||!id||rest.length||[s,e].some(x=>x!==undefined&&!/^\d+$/.test(x)))return {notFound:true};return {props:{}};}
