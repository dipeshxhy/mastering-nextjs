'use server';

export async function createTodo(formData: FormData) {
  const title = formData.get('title');

  console.log(title);
}

export async function createUser(formData: FormData) {
  const name = formData.get('name');
  const email = formData.get('email');
  const password = formData.get('password');

  console.log(name, email, password);
}
