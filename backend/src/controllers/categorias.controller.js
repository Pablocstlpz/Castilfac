"use strict";
import { Categoria } from "../models/categoria.model.js";

export const getCategorias = async (req, res) => {
  try {
    const categorias = await Categoria.findAll();

    //si no hay categorias devuelvo 404
    if (categorias.length === 0) {
      return res.status(404).json({ message: "No se encontraron categorias" });
    }

    //si todo va bien, devuelvo las categorias
    res.status(200).json(categorias);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener las categorías" });
  }
};

export const getCategoria = async (req, res) => {
  try {
    const idCategoria = req.params.id;

    //busco en la tabla por este id
    const categoria = await Categoria.findByPk(idCategoria);

    //si no existe devuelvo 404
    if (!categoria) {
      return res.status(404).json({ message: "No se encontro la categoria" });
    }

    //si hay dato lo devuelvo
    res.status(200).json(categoria);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener la categoría" });
  }
};
