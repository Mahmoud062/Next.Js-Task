import { dbConnection } from "@/app/_lib/dbconnection";
import { todoModel } from "@/app/_lib/models/todo";
import { activityModel } from "@/app/_lib/models/activity";
import { validationSchema } from "./schema";

dbConnection();

export async function GET() {
  // get all todos
  try {
    const todos = await todoModel.find();
    return new Response(JSON.stringify({ data: todos }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: "Error getting todos!" }));
  }
}

export async function POST(request) {
  const todo = await request.json();
  try {
    const validation = validationSchema.safeParse(todo);
    if(!validation.success){
        return new Response(JSON.stringify({ message: "Invalid Data" }),{status:422});
    }
    const newtodo =await todoModel.create(todo);
    try {
      await activityModel.create({
        todoId: newtodo._id,
        action: "create",
        from: null,
        to: { title: newtodo.title, status: newtodo.status },
        source: "api",
      });
    } catch {}
    return new Response(JSON.stringify({ data: newtodo }), { status: 201 });
  } catch (error) {
    return new Response(JSON.stringify({ message: "Error creating Todo" }));
  }
}
