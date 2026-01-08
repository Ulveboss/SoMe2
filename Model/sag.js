// Funktioner relateret til Sag-entiteten, exporteres nedenfor
// bliver importeret i & anvendt af sagController

import {supabase} from '../config.js'; // læser supabase-objekt ind fra config.js, 

// hent alle elementer i Sag-entiteten i databasen, asynkront/ikke-blokerende
async function getPosts() {
  const { data, error } = await supabase
    .from('posts')
    .select()
  if (error) {
    console.log(error);
    throw error;
  }
  return data;
}

async function getLikes() {
  const { data, error } = await supabase
    .from('likes')
    .select('*');

  if (error) {
    console.error('Error fetching likes:', error);
    throw error;
  }

  return data || [];
}

async function toggleLike(username, postId) {
  try {
    // Check if user already liked this post
    const { data: existing, error: checkError } = await supabase
      .from('likes')
      .select('*')
      .eq('username', username)
      .eq('post_id', postId);

    if (checkError) throw checkError;

    let liked;
    if (existing.length > 0) {
      // Already liked → remove like
      const { error: deleteError } = await supabase
        .from('likes')
        .delete()
        .eq('username', username)
        .eq('post_id', postId);
      if (deleteError) throw deleteError;
      liked = false;
    } else {
      // Add like
      const { error: insertError } = await supabase
        .from('likes')
        .insert([{ username, post_id: postId }]);
      if (insertError) throw insertError;
      liked = true;
    }

    // Get updated like count
    const { data: likesData, error: countError } = await supabase
      .from('likes')
      .select('*', { count: 'exact' })
      .eq('post_id', postId);

    if (countError) throw countError;

    return {
      liked,
      count: likesData.length
    };
  } catch (err) {
    console.error('toggleLike error:', err);
    throw err;
  }

}
async function uploadPost({ username, content, file }) {
  try {
    if (!username || !content) {
      throw new Error("Username and content are required");
    }

    let publicUrl = null;

    // Only upload if a file was provided
    if (file) {
      const { data: fileData, error: uploadError } = await supabase
        .storage
        .from("billeder")
        .upload(`posts/${Date.now()}_${file.originalname}`, file.buffer, {
          contentType: file.mimetype,
        });

      if (uploadError) throw uploadError;

      const { data: urlData, error: urlError } = supabase
        .storage
        .from("billeder")
        .getPublicUrl(fileData.path);

      if (urlError) throw urlError;

      publicUrl = urlData.publicUrl;
    }

    // Insert post into "posts" table
    const { data, error: insertError } = await supabase
      .from("posts")
      .insert({
        username,
        content,
        image_url: publicUrl, // either URL or null
      })
      .select();

    if (insertError) throw insertError;

    return data;

  } catch (err) {
    console.error("uploadPost error:", err);
    throw err;
  }
}





async function getSagerRotter() {
  const { data, error } = await supabase
    .from('Sag')
    .select().eq('art', 'Rotter'); // vælg alle sager med arten Rotter
  if (error) {
    console.log(error);
  }
  return data;
}

async function lukSag(req) {
  console.log(req.body)
  if (req.body === undefined) {
    const { data, error } = await supabase
      .from('Sag')
      .select();
    //.order('id', { ascending: false });
    if (error) {
      console.log(error);
      throw error;
    }
    return data;
  }
  else {
    // attribut-objektet som sendt parameter, brug som filter-værdi
    let body = req.body; // konverter json-streng tilbage til js-objekt

    const { data, error } = await supabase
      .from('Sag')
      .update({ status: body.status}).eq('id', body.sagID).select();
    if (error) {
      console.log(error);
    }
    return data;
  }
}

// gør funktionen getSager mulig at importere 
export {getPosts, uploadPost, getLikes, toggleLike};