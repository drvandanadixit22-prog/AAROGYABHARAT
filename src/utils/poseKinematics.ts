import * as THREE from 'three';

export interface JointRotation {
  x: number;
  y: number;
  z: number;
}

export interface YogaPose3DConfig {
  torsoPosition?: { x: number; y: number; z: number };
  torsoRotation?: JointRotation;
  spineRotation?: JointRotation;
  chestRotation?: JointRotation;
  headRotation?: JointRotation;

  // Left Arm (Shoulder + Elbow + Wrist)
  leftArmRotation?: JointRotation;
  leftForearmRotation?: JointRotation;
  leftWristRotation?: JointRotation;

  // Right Arm (Shoulder + Elbow + Wrist)
  rightArmRotation?: JointRotation;
  rightForearmRotation?: JointRotation;
  rightWristRotation?: JointRotation;

  // Left Leg (Hip + Knee + Ankle)
  leftLegRotation?: JointRotation;
  leftCalfRotation?: JointRotation;
  leftAnkleRotation?: JointRotation;

  // Right Leg (Hip + Knee + Ankle)
  rightLegRotation?: JointRotation;
  rightCalfRotation?: JointRotation;
  rightAnkleRotation?: JointRotation;
}

/**
 * Shared biomechanical proportions shared identically between
 * Yoga3DViewer.tsx and forward-kinematics unit verification.
 * Total standing sole-to-crown height ~1.816 m; Yoga mat top = y: 0.018.
 */
export const RIG_DIMENSIONS = {
  matTopY: 0.018,
  spineOffsetY: 0.10,
  chestOffsetY: 0.17,
  neckOffsetY: 0.27,
  headOffsetY: 0.11,
  headCrownOffsetY: 0.22,
  shoulderOffsetX: 0.215,
  shoulderOffsetY: 0.22,
  upperArmLength: 0.30,
  forearmLength: 0.27,
  palmCenterOffsetY: -0.045,
  handTipOffsetY: -0.125,
  hipOffsetX: 0.11,
  hipOffsetY: -0.06,
  thighLength: 0.42,
  shinLength: 0.41,
  soleOffsetY: -0.056,
  heelOffsetZ: -0.032,
  midfootOffsetZ: 0.055,
  toeOffsetZ: 0.165,
} as const;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface KinematicsVerification {
  pelvisWorld: Vec3;
  chestWorld: Vec3;
  headWorld: Vec3;
  headBackWorld: Vec3;
  leftShoulderWorld: Vec3;
  rightShoulderWorld: Vec3;
  leftElbowWorld: Vec3;
  rightElbowWorld: Vec3;
  leftWristWorld: Vec3;
  rightWristWorld: Vec3;
  leftPalmWorld: Vec3;
  rightPalmWorld: Vec3;
  leftHandWorld: Vec3;
  rightHandWorld: Vec3;
  leftHipWorld: Vec3;
  rightHipWorld: Vec3;
  leftKneeWorld: Vec3;
  rightKneeWorld: Vec3;
  leftAnkleWorld: Vec3;
  rightAnkleWorld: Vec3;
  leftHeelWorld: Vec3;
  rightHeelWorld: Vec3;
  leftFootWorld: Vec3;
  rightFootWorld: Vec3;
  leftToeWorld: Vec3;
  rightToeWorld: Vec3;
  chestNormalWorld: Vec3;
  minLowestPointY: number;
}

/**
 * Computes exact Three.js world-space coordinates of key anatomical landmarks
 * using the exact bone hierarchy rendered in Yoga3DViewer.tsx:
 * - Mat top surface is y = 0.018
 * - Left = -X side, Right = +X side, Up = +Y, Forward/Face = +Z
 *
 * Right-hand rule rotation reference ('XYZ' Euler order):
 * - Torso/Head (+Y pointing): +X tilt bends forward (+Z); -X tilt leans back (-Z)
 * - Limbs (-Y hanging): -X swings forward (+Z); +X swings backward (-Z)
 * - Knee flexion (calf folding backward -Z): +X positive (0 to +2.85 rad)
 * - Elbow flexion (forearm folding forward +Z): -X negative (0 to -2.55 rad)
 * - Left arm abduction outward (-X) / overhead: -Z negative (0 to -3.05 rad)
 * - Right arm abduction outward (+X) / overhead: +Z positive (0 to +3.05 rad)
 * - Ankle plantarflexion (pointing toes down): +X positive
 * - Ankle dorsiflexion (lifting toes toward shin): -X negative
 */
export function evaluatePoseKinematics(pose3D: YogaPose3DConfig): KinematicsVerification {
  const D = RIG_DIMENSIONS;

  const root = new THREE.Group();
  root.position.set(
    pose3D.torsoPosition?.x ?? 0,
    pose3D.torsoPosition?.y ?? 0.964,
    pose3D.torsoPosition?.z ?? 0
  );
  root.rotation.set(
    pose3D.torsoRotation?.x ?? 0,
    pose3D.torsoRotation?.y ?? 0,
    pose3D.torsoRotation?.z ?? 0
  );

  const spine = new THREE.Group();
  spine.position.set(0, D.spineOffsetY, 0);
  spine.rotation.set(
    pose3D.spineRotation?.x ?? 0,
    pose3D.spineRotation?.y ?? 0,
    pose3D.spineRotation?.z ?? 0
  );
  root.add(spine);

  const chest = new THREE.Group();
  chest.position.set(0, D.chestOffsetY, 0);
  chest.rotation.set(
    pose3D.chestRotation?.x ?? 0,
    pose3D.chestRotation?.y ?? 0,
    pose3D.chestRotation?.z ?? 0
  );
  spine.add(chest);

  const chestFrontMarker = new THREE.Object3D();
  chestFrontMarker.position.set(0, 0.13, 1.0);
  chest.add(chestFrontMarker);

  const chestCenterMarker = new THREE.Object3D();
  chestCenterMarker.position.set(0, 0.13, 0);
  chest.add(chestCenterMarker);

  const chestBackMarker = new THREE.Object3D();
  chestBackMarker.position.set(0, 0.15, -0.105);
  chest.add(chestBackMarker);

  const neck = new THREE.Group();
  neck.position.set(0, D.neckOffsetY, 0);
  chest.add(neck);

  const head = new THREE.Group();
  head.position.set(0, D.headOffsetY, 0);
  head.rotation.set(
    pose3D.headRotation?.x ?? 0,
    pose3D.headRotation?.y ?? 0,
    pose3D.headRotation?.z ?? 0
  );
  neck.add(head);

  const headCrown = new THREE.Object3D();
  headCrown.position.set(0, D.headCrownOffsetY, 0);
  head.add(headCrown);

  const headBack = new THREE.Object3D();
  headBack.position.set(0, 0.10, -0.125);
  head.add(headBack);

  const pelvisSeat = new THREE.Object3D();
  pelvisSeat.position.set(0, -0.09, -0.06);
  root.add(pelvisSeat);

  // Left Arm
  const leftShoulder = new THREE.Group();
  leftShoulder.position.set(-D.shoulderOffsetX, D.shoulderOffsetY, 0);
  leftShoulder.rotation.set(
    pose3D.leftArmRotation?.x ?? 0,
    pose3D.leftArmRotation?.y ?? 0,
    pose3D.leftArmRotation?.z ?? 0
  );
  chest.add(leftShoulder);

  const leftElbow = new THREE.Group();
  leftElbow.position.set(0, -D.upperArmLength, 0);
  leftElbow.rotation.set(
    pose3D.leftForearmRotation?.x ?? 0,
    pose3D.leftForearmRotation?.y ?? 0,
    pose3D.leftForearmRotation?.z ?? 0
  );
  leftShoulder.add(leftElbow);

  const leftWrist = new THREE.Group();
  leftWrist.position.set(0, -D.forearmLength, 0);
  leftWrist.rotation.set(
    pose3D.leftWristRotation?.x ?? 0,
    pose3D.leftWristRotation?.y ?? 0,
    pose3D.leftWristRotation?.z ?? 0
  );
  leftElbow.add(leftWrist);

  const leftPalmMarker = new THREE.Object3D();
  leftPalmMarker.position.set(0, D.palmCenterOffsetY, 0);
  leftWrist.add(leftPalmMarker);

  const leftHandTip = new THREE.Object3D();
  leftHandTip.position.set(0, D.handTipOffsetY, 0);
  leftWrist.add(leftHandTip);

  // Right Arm
  const rightShoulder = new THREE.Group();
  rightShoulder.position.set(D.shoulderOffsetX, D.shoulderOffsetY, 0);
  rightShoulder.rotation.set(
    pose3D.rightArmRotation?.x ?? 0,
    pose3D.rightArmRotation?.y ?? 0,
    pose3D.rightArmRotation?.z ?? 0
  );
  chest.add(rightShoulder);

  const rightElbow = new THREE.Group();
  rightElbow.position.set(0, -D.upperArmLength, 0);
  rightElbow.rotation.set(
    pose3D.rightForearmRotation?.x ?? 0,
    pose3D.rightForearmRotation?.y ?? 0,
    pose3D.rightForearmRotation?.z ?? 0
  );
  rightShoulder.add(rightElbow);

  const rightWrist = new THREE.Group();
  rightWrist.position.set(0, -D.forearmLength, 0);
  rightWrist.rotation.set(
    pose3D.rightWristRotation?.x ?? 0,
    pose3D.rightWristRotation?.y ?? 0,
    pose3D.rightWristRotation?.z ?? 0
  );
  rightElbow.add(rightWrist);

  const rightPalmMarker = new THREE.Object3D();
  rightPalmMarker.position.set(0, D.palmCenterOffsetY, 0);
  rightWrist.add(rightPalmMarker);

  const rightHandTip = new THREE.Object3D();
  rightHandTip.position.set(0, D.handTipOffsetY, 0);
  rightWrist.add(rightHandTip);

  // Left Leg
  const leftHip = new THREE.Group();
  leftHip.position.set(-D.hipOffsetX, D.hipOffsetY, 0);
  leftHip.rotation.set(
    pose3D.leftLegRotation?.x ?? 0,
    pose3D.leftLegRotation?.y ?? 0,
    pose3D.leftLegRotation?.z ?? 0
  );
  root.add(leftHip);

  const leftKnee = new THREE.Group();
  leftKnee.position.set(0, -D.thighLength, 0);
  leftKnee.rotation.set(
    pose3D.leftCalfRotation?.x ?? 0,
    pose3D.leftCalfRotation?.y ?? 0,
    pose3D.leftCalfRotation?.z ?? 0
  );
  leftHip.add(leftKnee);

  const leftAnkle = new THREE.Group();
  leftAnkle.position.set(0, -D.shinLength, 0);
  leftAnkle.rotation.set(
    pose3D.leftAnkleRotation?.x ?? 0,
    pose3D.leftAnkleRotation?.y ?? 0,
    pose3D.leftAnkleRotation?.z ?? 0
  );
  leftKnee.add(leftAnkle);

  const leftHeel = new THREE.Object3D();
  leftHeel.position.set(0, D.soleOffsetY, D.heelOffsetZ);
  leftAnkle.add(leftHeel);

  const leftFootSole = new THREE.Object3D();
  leftFootSole.position.set(0, D.soleOffsetY, D.midfootOffsetZ);
  leftAnkle.add(leftFootSole);

  const leftToe = new THREE.Object3D();
  leftToe.position.set(0, D.soleOffsetY, D.toeOffsetZ);
  leftAnkle.add(leftToe);

  // Right Leg
  const rightHip = new THREE.Group();
  rightHip.position.set(D.hipOffsetX, D.hipOffsetY, 0);
  rightHip.rotation.set(
    pose3D.rightLegRotation?.x ?? 0,
    pose3D.rightLegRotation?.y ?? 0,
    pose3D.rightLegRotation?.z ?? 0
  );
  root.add(rightHip);

  const rightKnee = new THREE.Group();
  rightKnee.position.set(0, -D.thighLength, 0);
  rightKnee.rotation.set(
    pose3D.rightCalfRotation?.x ?? 0,
    pose3D.rightCalfRotation?.y ?? 0,
    pose3D.rightCalfRotation?.z ?? 0
  );
  rightHip.add(rightKnee);

  const rightAnkle = new THREE.Group();
  rightAnkle.position.set(0, -D.shinLength, 0);
  rightAnkle.rotation.set(
    pose3D.rightAnkleRotation?.x ?? 0,
    pose3D.rightAnkleRotation?.y ?? 0,
    pose3D.rightAnkleRotation?.z ?? 0
  );
  rightKnee.add(rightAnkle);

  const rightHeel = new THREE.Object3D();
  rightHeel.position.set(0, D.soleOffsetY, D.heelOffsetZ);
  rightAnkle.add(rightHeel);

  const rightFootSole = new THREE.Object3D();
  rightFootSole.position.set(0, D.soleOffsetY, D.midfootOffsetZ);
  rightAnkle.add(rightFootSole);

  const rightToe = new THREE.Object3D();
  rightToe.position.set(0, D.soleOffsetY, D.toeOffsetZ);
  rightAnkle.add(rightToe);

  root.updateMatrixWorld(true);

  const readPos = (obj: THREE.Object3D): THREE.Vector3 => obj.getWorldPosition(new THREE.Vector3());

  const vPelvis = readPos(root);
  const vPelvisSeat = readPos(pelvisSeat);
  const vChest = readPos(chestCenterMarker);
  const vChestFront = readPos(chestFrontMarker);
  const vChestBack = readPos(chestBackMarker);
  const vHead = readPos(headCrown);
  const vHeadBack = readPos(headBack);

  const vLShoulder = readPos(leftShoulder);
  const vRShoulder = readPos(rightShoulder);
  const vLElbow = readPos(leftElbow);
  const vRElbow = readPos(rightElbow);
  const vLWrist = readPos(leftWrist);
  const vRWrist = readPos(rightWrist);
  const vLPalm = readPos(leftPalmMarker);
  const vRPalm = readPos(rightPalmMarker);
  const vLHand = readPos(leftHandTip);
  const vRHand = readPos(rightHandTip);

  const vLHip = readPos(leftHip);
  const vRHip = readPos(rightHip);
  const vLKnee = readPos(leftKnee);
  const vRKnee = readPos(rightKnee);
  const vLAnkle = readPos(leftAnkle);
  const vRAnkle = readPos(rightAnkle);
  const vLHeel = readPos(leftHeel);
  const vRHeel = readPos(rightHeel);
  const vLFoot = readPos(leftFootSole);
  const vRFoot = readPos(rightFootSole);
  const vLToe = readPos(leftToe);
  const vRToe = readPos(rightToe);

  const chestNormal = vChestFront.clone().sub(vChest).normalize();

  const minLowestPointY = Math.min(
    vPelvis.y - 0.11,
    vPelvisSeat.y,
    vChestBack.y,
    vHead.y,
    vHeadBack.y,
    vLShoulder.y - 0.07,
    vRShoulder.y - 0.07,
    vLElbow.y - 0.045,
    vRElbow.y - 0.045,
    vLWrist.y - 0.025,
    vRWrist.y - 0.025,
    vLPalm.y,
    vRPalm.y,
    vLHand.y,
    vRHand.y,
    vLKnee.y - 0.06,
    vRKnee.y - 0.06,
    vLAnkle.y - 0.04,
    vRAnkle.y - 0.04,
    vLHeel.y,
    vRHeel.y,
    vLFoot.y,
    vRFoot.y,
    vLToe.y,
    vRToe.y
  );

  const r = (n: number) => Math.round(n * 1000) / 1000;
  const toVec3 = (v: THREE.Vector3): Vec3 => ({ x: r(v.x), y: r(v.y), z: r(v.z) });

  return {
    pelvisWorld: toVec3(vPelvis),
    chestWorld: toVec3(vChest),
    headWorld: toVec3(vHead),
    headBackWorld: toVec3(vHeadBack),
    leftShoulderWorld: toVec3(vLShoulder),
    rightShoulderWorld: toVec3(vRShoulder),
    leftElbowWorld: toVec3(vLElbow),
    rightElbowWorld: toVec3(vRElbow),
    leftWristWorld: toVec3(vLWrist),
    rightWristWorld: toVec3(vRWrist),
    leftPalmWorld: toVec3(vLPalm),
    rightPalmWorld: toVec3(vRPalm),
    leftHandWorld: toVec3(vLHand),
    rightHandWorld: toVec3(vRHand),
    leftHipWorld: toVec3(vLHip),
    rightHipWorld: toVec3(vRHip),
    leftKneeWorld: toVec3(vLKnee),
    rightKneeWorld: toVec3(vRKnee),
    leftAnkleWorld: toVec3(vLAnkle),
    rightAnkleWorld: toVec3(vRAnkle),
    leftHeelWorld: toVec3(vLHeel),
    rightHeelWorld: toVec3(vRHeel),
    leftFootWorld: toVec3(vLFoot),
    rightFootWorld: toVec3(vRFoot),
    leftToeWorld: toVec3(vLToe),
    rightToeWorld: toVec3(vRToe),
    chestNormalWorld: toVec3(chestNormal),
    minLowestPointY: r(minLowestPointY),
  };
}
