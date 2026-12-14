const bundle=harness(0);bundle.visible=false;scene.add(bundle)
window.layerPicture=(m,i,ang,type=0)=>{
 if(type!==piece)changePiece(type)
 bundle.visible=false;const g=i===10?bundle:tree[m][i],o=g.position.clone()
 for(let n of tree)for(let p of n)p.visible=false
 if(lines)lines.visible=false;if(cableSet)cableSet.visible=false
 ground.visible=false;g.visible=true;g.position.set(0,0,0)
 const box=g.userData.bounds,cen=box.getCenter(V())
 const [a,b]=viewModes[ang]
 const el=m&&ang==='3B'?.42:b
 const dir=V(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el))
 camera.position.copy(cen).addScaledVector(dir,720);camera.lookAt(cen)
 const t=V(1,0,0).applyQuaternion(camera.quaternion),v=V(0,1,0).applyQuaternion(camera.quaternion),sz=box.getSize(V())
 const width=Math.abs(t.x)*sz.x+Math.abs(t.z)*sz.z,ht=Math.abs(v.x)*sz.x+Math.abs(v.y)*sz.y+Math.abs(v.z)*sz.z
 const w=width*1.04,h=ht*1.04,pw=m?510:650,ph=Math.max(2,Math.round(pw*h/w))
 camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 renderer.setPixelRatio(1);renderer.setSize(pw,ph,false);renderer.render(scene,camera)
 const url=canvas.toDataURL('image/webp',.86)
 g.position.copy(o);return{w,h,url,c:cen.toArray()}
}
