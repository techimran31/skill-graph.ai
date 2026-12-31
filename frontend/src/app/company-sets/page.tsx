"use client";

import { useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, ButtonLink, Card, PageHeader } from "@/components/common";
import { cn } from "@/utils";

const COMPANIES = [
  {
    name: "TCS",
    pattern: "TCS NQT & Digital",
    sections: ["Numerical Ability", "Reasoning Ability", "Verbal Ability", "Hands-on Coding (2 problems)", "Technical Interview"],
    sampleQuestions: [
      { category: "Aptitude", q: "Find the remainder when 7^100 is divided by 6." },
      { category: "Coding", q: "Rotate an array of N elements by K positions in-place." },
      { category: "Technical", q: "Explain ACID properties in DBMS with real-world examples." },
    ],
  },
  {
    name: "Infosys",
    pattern: "Infosys SP / DSE & System Engineer",
    sections: ["Reasoning & Mathematical Ability", "Verbal Ability", "Pseudocode", "Coding (DSA)", "Technical & HR Interview"],
    sampleQuestions: [
      { category: "Reasoning", q: "Cryptarithmetic & syllogism deduction puzzles." },
      { category: "Coding", q: "Find the longest palindromic substring in O(n^2) time." },
      { category: "Technical", q: "Difference between REST and GraphQL APIs." },
    ],
  },
  {
    name: "Wipro",
    pattern: "Wipro NLTH",
    sections: ["Aptitude & Logical", "Verbal & Essay Writing", "Automata Coding", "Technical Interview"],
    sampleQuestions: [
      { category: "Verbal", q: "Write a structured 200-word essay on AI in Healthcare." },
      { category: "Coding", q: "Check if two strings are anagrams without sorting." },
      { category: "Technical", q: "Explain polymorphism and method overriding in OOP." },
    ],
  },
  {
    name: "Accenture",
    pattern: "Accenture Cognitive & Technical",
    sections: ["Cognitive Assessment", "Technical MCQ (Networking, Cloud, Pseudocode)", "Coding Round", "Communication & HR"],
    sampleQuestions: [
      { category: "Technical", q: "Trace output of recursive pseudocode with bitwise operators." },
      { category: "Coding", q: "Count pairs in an array whose sum is divisible by K." },
      { category: "Interview", q: "Describe a time you resolved a team conflict." },
    ],
  },
  {
    name: "Cognizant",
    pattern: "Cognizant GenC / GenC Next",
    sections: ["Quantitative & Logical", "Verbal Ability", "SQL & Java/Python Coding", "Technical Interview"],
    sampleQuestions: [
      { category: "SQL", q: "Write a SQL query to find the 2nd highest salary per department." },
      { category: "Coding", q: "Reverse words in a sentence while preserving whitespace." },
      { category: "Technical", q: "Explain normalization (1NF, 2NF, 3NF, BCNF)." },
    ],
  },
  {
    name: "Capgemini",
    pattern: "Capgemini Exceller",
    sections: ["Pseudocode & Data Structures", "English Communication", "Game-Based Aptitude", "Coding & Technical Interview"],
    sampleQuestions: [
      { category: "Pseudocode", q: "Predict output of stack & queue pointer manipulations." },
      { category: "Coding", q: "Merge two sorted linked lists in O(n + m) time." },
      { category: "Technical", q: "Explain SDLC vs Agile Scrum ceremonies." },
    ],
  },
  {
    name: "HCL",
    pattern: "HCL Tech Hiring",
    sections: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability", "Core CS & Coding", "Technical Interview"],
    sampleQuestions: [
      { category: "Aptitude", q: "Time, work & pipes cisterns problems." },
      { category: "Coding", q: "Find the first non-repeating character in a string." },
      { category: "Technical", q: "Explain TCP 3-way handshake and HTTP status codes." },
    ],
  },
];

export default function CompanySetsPage() {
  const [selected, setSelected] = useState(COMPANIES[0]);

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="CompanySets"
          description="Company-specific placement preparation organized by aptitude, reasoning, verbal, coding, and technical interviews."
        >
          <ButtonLink href="/practice/aptitude" variant="ghost">
            Aptitude Practice
          </ButtonLink>
          <ButtonLink href="/zilolab" variant="brand">
            Coding Lab
          </ButtonLink>
        </PageHeader>

        <div className="flex flex-wrap gap-2">
          {COMPANIES.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setSelected(c)}
              className={cn(
                "rounded-xl border px-4 py-2 text-sm font-semibold transition",
                selected.name === c.name
                  ? "border-violet-600 bg-violet-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-violet-300",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <Card>
            <Badge tone="brand">{selected.pattern}</Badge>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">{selected.name} Hiring Blueprint</h2>
            <p className="mt-1 text-sm text-slate-600">Exam rounds and evaluation focus areas:</p>
            <ul className="mt-4 space-y-2">
              {selected.sections.map((sec, idx) => (
                <li key={sec} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                    {idx + 1}
                  </span>
                  <span className="font-medium text-slate-800">{sec}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <ButtonLink href="/assessments" variant="brand" size="sm">
                Take Skill Assessment
              </ButtonLink>
              <ButtonLink href="/careerpilot/mock-interview" variant="ghost" size="sm">
                Practice {selected.name} Mock Interview
              </ButtonLink>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900">Sample {selected.name} Questions</h2>
            <div className="mt-3 space-y-3">
              {selected.sampleQuestions.map((item, idx) => (
                <div key={idx} className="rounded-xl border border-slate-100 p-3.5">
                  <Badge tone="neutral">{item.category}</Badge>
                  <p className="mt-2 text-sm font-medium text-slate-800">{item.q}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </Protected>
  );
}
