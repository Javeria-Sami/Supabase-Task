import React, { useEffect, useState } from "react";
import { supabase } from "../supabase/client";

export default function TaskManager({ session }) {
  const [newTask, setnewTask] = useState({ title: "", description: "" });
  const [task, setTask] = useState([]);
  const [newDescription, setNewDescription] = useState("");
  const [taskImage, setTaskImage] = useState(null);
  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    const channel = supabase.channel("tasks-channel");
    channel
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "tasks" },
        (payload) => {
          const newTask = payload.new;
          setTask((prev) => [...prev, newTask]);
        },
      )
      .subscribe((status) => {
        console.log("Subscription: ", status);
      });

    // Cleanup on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  console.log(task);
  console.log(task);
  const changeHandler = (e) => {
    console.log(e.target.name, e.target.value);
    const name = e.target.name;
    const val = e.target.value;
    setnewTask((prev) => ({
      ...prev,
      [name]: val,
    }));
  };

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error reading task: ", error.message);
      return;
    }

    setTask(data);
  };

  const deleteTask = async (id) => {
    const { error } = await supabase.from("tasks").delete().eq("id", id);

    if (error) {
      console.error("error deleting task: ", error.message);
    }
  };

  const updateTask = async (id) => {
    const { error } = await supabase
      .from("tasks")
      .update({ description: newDescription })
      .eq("id", id);

    if (error) {
      console.error("error updating task: ", error.message);
    }
  };

  const uploadImage = async (file) => {
    const filePath = `${file.name}-${Date.now()}`;

    const { error } = await supabase.storage
      .from("tasks-images")
      .upload(filePath, file);

    if (error) {
      console.error("Error uploading image:", error.message);
      return null;
    }

    const { data } = await supabase.storage
      .from("tasks-images")
      .getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let imageUrl = null;
    if (taskImage) {
      imageUrl = await uploadImage(taskImage);
    }

    const { error, data } = await supabase
      .from("tasks")
      .insert({ ...newTask, email: session.user.email, image_url: imageUrl })
      .select()
      .single();

    if (error) {
      console.log("Error adding task: ", error.message);
      return;
    }

    setTask((prev) => [...prev, data]);

    console.log("Data: ", data);
    if (data) {
      setnewTask({ title: "", description: "" });
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setTaskImage(e.target.files[0]);
    }
  };

  return (
    <div className="task-container">
      <h1 className="task-title">Task Manager</h1>

      <form onSubmit={handleSubmit} className="task-form">
        <input
          type="text"
          placeholder="Task Title"
          className="task-input"
          name="title"
          value={newTask.title}
          onChange={changeHandler}
        />

        <input type="file" accept="image/*" onChange={handleFileChange} />
        <textarea
          placeholder="Task Description"
          className="task-textarea"
          name="description"
          value={newTask.description}
          onChange={changeHandler}
        ></textarea>

        <button type="submit" className="task-button">
          Add Task
        </button>
      </form>

      <div className="task-list">
        {task.map((task) => (
          <div key={task.id} className="task-card">
            <div className="task-info">
              <h2>{task.title}</h2>
              <p>{task.description}</p>
              <img src={task.image_url} style={{ height: 70 }} alt="" />
            </div>
            <div className="task-actions">
              <textarea
                placeholder="updated description"
                onChange={(e) => setNewDescription(e.target.value)}
              />
              <button className="edit-btn" onClick={() => updateTask(task.id)}>
                Edit
              </button>
              <button
                className="delete-btn"
                onClick={() => deleteTask(task.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
