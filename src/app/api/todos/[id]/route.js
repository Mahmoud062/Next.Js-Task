import { dbConnection } from "@/app/_lib/dbconnection";
import { todoModel } from "@/app/_lib/models/todo";
import { activityModel } from "@/app/_lib/models/activity";
dbConnection();
export async function GET(req, { params }) {
  const { id } = await params;
  try {
    const todo = await todoModel.findById(id);
    if (!todo) {
      return new Response(JSON.stringify({ message: "Not found" }), { status: 404 });
    }
    return new Response(JSON.stringify({ data: todo }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: "Error fetching todo" }), { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  const { id } = await params;
  try {
    const body = await req.json();
    // simple validation (you can reuse zod schema if imported)
    const updates = {};
    if (body.title) updates.title = body.title;
    if (body.status) updates.status = body.status;

    const previous = await todoModel.findById(id).lean();
    const updated = await todoModel.findByIdAndUpdate(id, updates, { new: true });
    if (!updated) return new Response(JSON.stringify({ message: "Not found" }), { status: 404 });
    // log activity
    try {
      await activityModel.create({
        todoId: id,
        action: "update",
        from: previous ? { title: previous.title, status: previous.status } : undefined,
        to: { title: updated.title, status: updated.status },
        source: body.source || "api",
      });
    } catch {}
    return new Response(JSON.stringify({ data: updated }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: "Error updating todo" }), { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { id } = await params;
  try {
    const previous = await todoModel.findById(id).lean();
    const deleted = await todoModel.findByIdAndDelete(id);
    if (!deleted) return new Response(JSON.stringify({ message: "Not found" }), { status: 404 });
    try {
      await activityModel.create({
        todoId: id,
        action: "delete",
        from: previous ? { title: previous.title, status: previous.status } : undefined,
        to: null,
        source: "api",
      });
    } catch {}
    return new Response(JSON.stringify({ message: "Deleted" }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: "Error deleting todo" }), { status: 500 });
  }
}
