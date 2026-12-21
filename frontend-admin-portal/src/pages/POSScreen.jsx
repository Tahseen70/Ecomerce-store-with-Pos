import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { fetchProducts } from "../features/productAdminSlice";
import POSTerminal from "../components/POSTerminal";
import ReceiptPrint from "../components/ReceiptPrint";

export default function POSScreen() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <>
      <POSTerminal />
      <ReceiptPrint />
    </>
  );
}
