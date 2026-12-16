import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
const cards=[
['Getting started','Explore the project and its current capabilities.','/project/overview/','M4 19V5l16 7-16 7Z'],
['Architecture','Understand the execution engine and system design.','/architecture/system-design/','M3 3h7v7H3z M14 14h7v7h-7z M10 6h7v8'],
['Connectors','Explore source and destination interfaces.','/architecture/connectors/','M8 3v5m8-5v5M5 8h14v4a7 7 0 0 1-14 0zm7 11v3'],
['Pipeline configuration','Configure and execute data integration workflows.','/architecture/configuration-and-execution/','M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-5 0v6'],
['Development','Build, test and contribute to DataBridge.','/development/workflow-and-testing/','m8 6-6 6 6 6m8-12 6 6-6 6'],
['Roadmap','Track planned features and milestones.','/project/roadmap/','M4 4h16v16H4z M4 10h16M10 4v16']];
export default function Home(){return <Layout title="Documentation" description="DataBridge technical documentation"><main className="db-home"><h1>DataBridge documentation</h1><p>Everything you need to understand, build and operate DataBridge data integration pipelines.</p><h2>Explore DataBridge</h2><div className="db-grid">{cards.map(([title,description,to,path])=><Link className="db-card" to={to} key={to}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={path}/></svg><h3>{title}</h3><p>{description}</p></Link>)}</div><div className="db-status"><strong>Early development</strong> · DataBridge is under active development. See the <Link to="/project/roadmap/">roadmap</Link> for current scope.</div></main></Layout>}