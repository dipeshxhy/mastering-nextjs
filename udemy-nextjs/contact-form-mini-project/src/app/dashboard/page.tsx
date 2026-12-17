import StatusButton from '../../components/StatusButton';
import { connectDB } from '../../lib/db';
import Contact from '../../lib/model/contact';
type ContactType = {
  _id: string;
  name: string;
  email: string;
  status: 'pending' | 'resolved';
  message: string;
};

export default async function DashboardPage() {
  await connectDB();
  const contacts = await Contact.find();
  if (!contacts) {
    return <div>No contacts found</div>;
  }
  return (
    <div className="p-10">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Your Contacts</h1>

        <div className="space-y-4">
          {contacts.map((contact: ContactType) => (
            <div
              key={contact._id}
              className="p-4 border border-gray-200 rounded-lg hover:border-indigo-400 transition"
            >
              <p className="text-gray-900 font-semibold">Name: {contact.name}</p>
              <p className="text-gray-600">Email: {contact.email}</p>
              {contact.phone && <p className="text-gray-600">Phone: {contact.phone}</p>}
              <p className="text-gray-600">Message: {contact.message}</p>
              {contact.status === 'resolved' ? (
                <p className="text-green-600">Status: Resolved</p>
              ) : (
                <StatusButton id={contact._id.toString()} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
