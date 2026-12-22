import React,{createContext,useCallback,useContext,useEffect,useMemo,useState} from 'react';
import {useAuth} from './AuthContext';
import {API_BASE_URL} from '../services/apiConfig';
import type {Product} from '../types/product';
import {normalizeProduct} from '../services/productService';

type FavoriteState={ids:Set<string>;products:Product[];toggle:(productId:string)=>Promise<void>;remove:(productId:string)=>Promise<void>;refresh:()=>Promise<void>};
const Context=createContext<FavoriteState|null>(null);const key='kyraa_guest_favorites';
const readGuest=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]') as string[]}catch{return []}};
export const FavoritesProvider:React.FC<{children:React.ReactNode}>=({children})=>{const {user}=useAuth();const [products,setProducts]=useState<Product[]>([]);const [ids,setIds]=useState<Set<string>>(new Set(readGuest()));
 const refresh=useCallback(async()=>{if(!user){setIds(new Set(readGuest()));return}const response=await fetch(`${API_BASE_URL}/favorites`,{credentials:'include',cache:'no-store'});if(!response.ok)throw Error('Favorites could not be loaded.');const json=await response.json();const list=((json.data||[]) as unknown[]).map(normalizeProduct);setProducts(list);setIds(new Set(list.map(p=>p.id).filter(Boolean)));},[user]);
 useEffect(()=>{let active=true;const run=async()=>{if(!user){setProducts([]);setIds(new Set(readGuest()));return}try{const local=readGuest();for(const productId of local)await fetch(`${API_BASE_URL}/favorites`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId})});localStorage.removeItem(key);await refresh()}catch{if(active)setProducts([])}};void run();return()=>{active=false}},[user,refresh]);
 const toggle=useCallback(async(productId:string)=>{if(!user)return;const exists=ids.has(productId);setIds(current=>{const next=new Set(current);exists?next.delete(productId):next.add(productId);return next});const response=await fetch(`${API_BASE_URL}/favorites${exists?`/${encodeURIComponent(productId)}`:''}`,{method:exists?'DELETE':'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:exists?undefined:JSON.stringify({productId})});if(!response.ok)await refresh();else await refresh()},[user,ids,refresh]);
 const remove=useCallback(async(productId:string)=>{if(!user)return;const response=await fetch(`${API_BASE_URL}/favorites/${encodeURIComponent(productId)}`,{method:'DELETE',credentials:'include'});if(response.ok)await refresh()},[user,refresh]);
 const value=useMemo(()=>({ids,products,toggle,remove,refresh}),[ids,products,toggle,remove,refresh]);return <Context.Provider value={value}>{children}</Context.Provider>};
export const useFavorites=()=>{const value=useContext(Context);if(!value)throw Error('useFavorites must be inside FavoritesProvider');return value};
