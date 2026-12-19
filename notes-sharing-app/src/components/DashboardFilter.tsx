'use client';

import { useState } from 'react';

type NoteItem = {
  _id: string;
  title: string;
  description: string;
  subject: string;
  chapter: string;
  fileUrl: string;
  fileType: 'image' | 'pdf';
};

export default function DashboardFilter({ notes }: { notes: NoteItem[] }) {
  const [selectedSubject, setSelectedSubject] = useState('All');

  const subjects = ['All', ...Array.from(new Set(notes.map((n) => n.subject)))];

  const filteredNotes =
    selectedSubject === 'All' ? notes : notes.filter((note) => note.subject === selectedSubject);

  return (
    <div className="space-y-6">
      {/* Subject Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {subjects.map((subj) => (
          <button
            key={subj}
            onClick={() => setSelectedSubject(subj)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
              selectedSubject === subj
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {subj}
          </button>
        ))}
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <p className="text-gray-500">No notes uploaded yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNotes.map((note) => (
            <div
              key={note._id}
              className="bg-white border rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                    {note.subject}
                  </span>
                  <span className="text-xs text-gray-500">{note.chapter}</span>
                </div>
                <h3 className="font-bold text-lg">{note.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-3">{note.description}</p>
              </div>

              <a
                href={note.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-center w-full bg-gray-900 hover:bg-gray-800 text-white text-sm py-2 rounded-lg"
              >
                {note.fileType === 'pdf' ? 'Open PDF Note' : 'View Image Note'}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
