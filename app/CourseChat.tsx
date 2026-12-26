'use client';
import { useState } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatPanel, AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import { chatPolicy } from '../lib/chatPolicy.ts';

export default function CourseChat(){
 const [client] = useState(()=>new AiConnect({siteKey:process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY}));
 return <AiConnectProvider client={client} locale="en">
   <AiChatPanel mcp="/api/mcp" system={chatPolicy.instructions} guards={chatPolicy} title="Course adviser" suggestions={chatPolicy.sampleQuestions} toolLabels={{search_courses:'Finding matching courses',get_course:'Reading course details'}} credit />
 </AiConnectProvider>;
}
